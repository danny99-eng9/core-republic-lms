import { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

export interface ClassReportRow {
  class_id: string;
  class_name: string;
  course_title: string;
  learners: number;
  lessons: number;
  assignments: number;
  submissions: number;
  /** Submissions as a share of assignments × learners, or null. */
  submission_rate: number | null;
  /** Average grade across graded submissions, or null. */
  average_grade: number | null;
  /** Present+late share of marked attendance, or null. */
  attendance_rate: number | null;
}

export interface PlatformReport {
  learners: number;
  teachers: number;
  programmes: number;
  courses: number;
  classes: number;
  pending_approvals: number;
  rows: ClassReportRow[];
}

/**
 * Platform totals plus a per-class summary for the admin reports page.
 * Admin RLS sees everything; counts degrade to zero pre-migration.
 */
export async function getPlatformReport(
  supabase: Client
): Promise<PlatformReport> {
  const countOf = async (
    table: string,
    eq?: [string, string]
  ): Promise<number> => {
    let query = supabase
      .from(table)
      .select("id", { count: "exact", head: true });
    if (eq) query = query.eq(eq[0], eq[1]);
    const { count, error } = await query;
    return error ? 0 : (count ?? 0);
  };

  const [learners, teachers, programmes, courses, pendingApprovals] =
    await Promise.all([
      countOf("user_roles", ["role", "learner"]),
      countOf("user_roles", ["role", "teacher"]),
      countOf("programs"),
      countOf("courses"),
      countOf("approval_requests", ["status", "pending"]),
    ]);

  const { data: classRows } = await supabase
    .from("classes")
    .select("id, name, courses(title)")
    .order("name");
  const classes = (classRows ?? []) as unknown as {
    id: string;
    name: string;
    courses: { title: string } | null;
  }[];
  const classIds = classes.map((c) => c.id);

  const rows: ClassReportRow[] = classes.map((c) => ({
    class_id: c.id,
    class_name: c.name,
    course_title: c.courses?.title ?? "—",
    learners: 0,
    lessons: 0,
    assignments: 0,
    submissions: 0,
    submission_rate: null,
    average_grade: null,
    attendance_rate: null,
  }));
  const byId = new Map(rows.map((r) => [r.class_id, r]));

  if (classIds.length > 0) {
    const [enrollments, lessons, assignments, sessions] = await Promise.all([
      supabase
        .from("enrollments")
        .select("class_id")
        .in("class_id", classIds)
        .eq("status", "active"),
      supabase.from("lessons").select("class_id").in("class_id", classIds),
      supabase
        .from("assignments")
        .select("id, class_id, max_marks")
        .in("class_id", classIds),
      supabase
        .from("live_sessions")
        .select("id, class_id")
        .in("class_id", classIds),
    ]);

    for (const e of enrollments.data ?? []) {
      const row = byId.get(e.class_id as string);
      if (row) row.learners += 1;
    }
    for (const l of lessons.data ?? []) {
      const row = byId.get(l.class_id as string);
      if (row) row.lessons += 1;
    }

    const assignmentClass = new Map<string, string>();
    const assignmentMax = new Map<string, number>();
    for (const a of assignments.data ?? []) {
      assignmentClass.set(a.id as string, a.class_id as string);
      assignmentMax.set(a.id as string, Number(a.max_marks ?? 100));
      const row = byId.get(a.class_id as string);
      if (row) row.assignments += 1;
    }

    if (assignmentClass.size > 0) {
      const { data: submissions } = await supabase
        .from("submissions")
        .select("id, assignment_id")
        .in("assignment_id", [...assignmentClass.keys()]);
      const submissionAssignment = new Map<string, string>();
      for (const s of submissions ?? []) {
        submissionAssignment.set(s.id as string, s.assignment_id as string);
        const row = byId.get(assignmentClass.get(s.assignment_id as string) ?? "");
        if (row) row.submissions += 1;
      }
      if (submissionAssignment.size > 0) {
        const { data: grades } = await supabase
          .from("grades")
          .select("submission_id, marks_obtained")
          .in("submission_id", [...submissionAssignment.keys()]);
        const gradeSums = new Map<string, { sum: number; count: number }>();
        for (const g of grades ?? []) {
          const assignmentId = submissionAssignment.get(
            g.submission_id as string
          );
          if (!assignmentId) continue;
          const classId = assignmentClass.get(assignmentId);
          const max = assignmentMax.get(assignmentId) ?? 100;
          if (!classId || max <= 0) continue;
          const entry = gradeSums.get(classId) ?? { sum: 0, count: 0 };
          entry.sum += (Number(g.marks_obtained) / max) * 100;
          entry.count += 1;
          gradeSums.set(classId, entry);
        }
        for (const [classId, { sum, count }] of gradeSums) {
          const row = byId.get(classId);
          if (row && count > 0) row.average_grade = Math.round(sum / count);
        }
      }
    }

    const sessionClass = new Map<string, string>();
    for (const s of sessions.data ?? [])
      sessionClass.set(s.id as string, s.class_id as string);
    if (sessionClass.size > 0) {
      const { data: attendance } = await supabase
        .from("attendance")
        .select("live_session_id, status")
        .in("live_session_id", [...sessionClass.keys()]);
      const tally = new Map<string, { attended: number; marked: number }>();
      for (const a of attendance ?? []) {
        const classId = sessionClass.get(a.live_session_id as string);
        if (!classId) continue;
        const entry = tally.get(classId) ?? { attended: 0, marked: 0 };
        entry.marked += 1;
        if (a.status === "present" || a.status === "late") entry.attended += 1;
        tally.set(classId, entry);
      }
      for (const [classId, { attended, marked }] of tally) {
        const row = byId.get(classId);
        if (row && marked > 0)
          row.attendance_rate = Math.round((attended / marked) * 100);
      }
    }

    for (const row of rows) {
      const expected = row.assignments * row.learners;
      row.submission_rate =
        expected > 0 ? Math.round((row.submissions / expected) * 100) : null;
    }
  }

  return {
    learners,
    teachers,
    programmes,
    courses,
    classes: classes.length,
    pending_approvals: pendingApprovals,
    rows,
  };
}
