import { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

export interface AssignmentView {
  id: string;
  class_id: string;
  title: string;
  instructions: string | null;
  due_at: string | null;
  max_marks: number;
  allow_resubmission: boolean;
  is_published: boolean;
  submission_count: number;
  graded_count: number;
}

export interface SubmissionView {
  id: string;
  assignment_id: string;
  student_id: string;
  body_text: string | null;
  file_name: string | null;
  size_bytes: number | null;
  storage_path: string | null;
  signed_url: string | null;
  submitted_at: string;
  marks_obtained: number | null;
  feedback: string | null;
  graded_at: string | null;
}

export interface StudentAssignmentView {
  assignment: AssignmentView;
  submission: SubmissionView | null;
}

export interface SubmissionRowView extends SubmissionView {
  student_name: string;
  student_email: string;
}

const ASSIGNMENT_COLUMNS =
  "id, class_id, title, instructions, due_at, max_marks, allow_resubmission, is_published";
const SUBMISSION_COLUMNS =
  "id, assignment_id, student_id, body_text, storage_path, file_name, size_bytes, submitted_at";

function toAssignment(
  row: Record<string, unknown>,
  submissionCount = 0,
  gradedCount = 0
): AssignmentView {
  return {
    id: row.id as string,
    class_id: row.class_id as string,
    title: row.title as string,
    instructions: (row.instructions as string | null) ?? null,
    due_at: (row.due_at as string | null) ?? null,
    max_marks: Number(row.max_marks ?? 100),
    allow_resubmission: Boolean(row.allow_resubmission),
    is_published: Boolean(row.is_published),
    submission_count: submissionCount,
    graded_count: gradedCount,
  };
}

async function signSubmissionFile(
  supabase: Client,
  storagePath: string | null
): Promise<string | null> {
  if (!storagePath) return null;
  const { data } = await supabase.storage
    .from("submissions")
    .createSignedUrl(storagePath, 3600);
  return data?.signedUrl ?? null;
}

function toSubmission(
  row: Record<string, unknown>,
  grade: Record<string, unknown> | undefined,
  signedUrl: string | null
): SubmissionView {
  return {
    id: row.id as string,
    assignment_id: row.assignment_id as string,
    student_id: row.student_id as string,
    body_text: (row.body_text as string | null) ?? null,
    file_name: (row.file_name as string | null) ?? null,
    size_bytes: (row.size_bytes as number | null) ?? null,
    storage_path: (row.storage_path as string | null) ?? null,
    signed_url: signedUrl,
    submitted_at: row.submitted_at as string,
    marks_obtained:
      grade?.marks_obtained != null ? Number(grade.marks_obtained) : null,
    feedback: (grade?.feedback as string | null) ?? null,
    graded_at: (grade?.graded_at as string | null) ?? null,
  };
}

/**
 * Assignments of a class with submission/graded counts for the manager
 * view. RLS decides who sees what (students only ever see published ones).
 * Returns [] while migration 0003 has not been run yet.
 */
export async function getAssignments(
  supabase: Client,
  classId: string
): Promise<AssignmentView[]> {
  const { data: assignments, error } = await supabase
    .from("assignments")
    .select(ASSIGNMENT_COLUMNS)
    .eq("class_id", classId)
    .order("created_at", { ascending: true });
  if (error || !assignments) return [];

  const ids = assignments.map((a) => a.id as string);
  const counts = new Map<string, number>();
  const graded = new Map<string, number>();
  if (ids.length > 0) {
    const { data: submissions } = await supabase
      .from("submissions")
      .select("id, assignment_id")
      .in("assignment_id", ids);
    const assignmentOf = new Map<string, string>();
    for (const s of submissions ?? []) {
      counts.set(
        s.assignment_id as string,
        (counts.get(s.assignment_id as string) ?? 0) + 1
      );
      assignmentOf.set(s.id as string, s.assignment_id as string);
    }
    if (assignmentOf.size > 0) {
      const { data: grades } = await supabase
        .from("grades")
        .select("submission_id")
        .in("submission_id", [...assignmentOf.keys()]);
      for (const g of grades ?? []) {
        const assignmentId = assignmentOf.get(g.submission_id as string);
        if (assignmentId)
          graded.set(assignmentId, (graded.get(assignmentId) ?? 0) + 1);
      }
    }
  }

  return assignments.map((a) =>
    toAssignment(
      a as Record<string, unknown>,
      counts.get(a.id as string) ?? 0,
      graded.get(a.id as string) ?? 0
    )
  );
}

/** Published assignments with the student's own submission and grade. */
export async function getStudentAssignments(
  supabase: Client,
  classId: string,
  studentId: string
): Promise<StudentAssignmentView[]> {
  const assignments = await getAssignments(supabase, classId);
  if (assignments.length === 0) return [];

  const { data: submissions } = await supabase
    .from("submissions")
    .select(SUBMISSION_COLUMNS)
    .eq("student_id", studentId)
    .in(
      "assignment_id",
      assignments.map((a) => a.id)
    );

  const submissionRows = (submissions ?? []) as Record<string, unknown>[];
  const gradesBySubmission = new Map<string, Record<string, unknown>>();
  if (submissionRows.length > 0) {
    const { data: grades } = await supabase
      .from("grades")
      .select("submission_id, marks_obtained, feedback, graded_at")
      .in(
        "submission_id",
        submissionRows.map((s) => s.id as string)
      );
    for (const g of grades ?? [])
      gradesBySubmission.set(
        g.submission_id as string,
        g as Record<string, unknown>
      );
  }

  const byAssignment = new Map<string, SubmissionView>();
  for (const row of submissionRows) {
    const signedUrl = await signSubmissionFile(
      supabase,
      (row.storage_path as string | null) ?? null
    );
    byAssignment.set(
      row.assignment_id as string,
      toSubmission(row, gradesBySubmission.get(row.id as string), signedUrl)
    );
  }

  return assignments.map((assignment) => ({
    assignment,
    submission: byAssignment.get(assignment.id) ?? null,
  }));
}

/** One assignment with every submission, for the grading page. */
export async function getAssignmentWithSubmissions(
  supabase: Client,
  assignmentId: string
): Promise<{ assignment: AssignmentView; submissions: SubmissionRowView[] } | null> {
  const { data: assignmentRow, error } = await supabase
    .from("assignments")
    .select(ASSIGNMENT_COLUMNS)
    .eq("id", assignmentId)
    .maybeSingle();
  if (error || !assignmentRow) return null;

  const { data: submissions } = await supabase
    .from("submissions")
    .select(
      `${SUBMISSION_COLUMNS}, profiles!submissions_student_id_fkey(full_name, email)`
    )
    .eq("assignment_id", assignmentId)
    .order("submitted_at", { ascending: true });

  const rows = (submissions ?? []) as unknown as Record<string, unknown>[];
  const gradesBySubmission = new Map<string, Record<string, unknown>>();
  if (rows.length > 0) {
    const { data: grades } = await supabase
      .from("grades")
      .select("submission_id, marks_obtained, feedback, graded_at")
      .in(
        "submission_id",
        rows.map((s) => s.id as string)
      );
    for (const g of grades ?? [])
      gradesBySubmission.set(
        g.submission_id as string,
        g as Record<string, unknown>
      );
  }

  const views: SubmissionRowView[] = [];
  for (const row of rows) {
    const profile = row.profiles as
      | { full_name: string; email: string }
      | null;
    const signedUrl = await signSubmissionFile(
      supabase,
      (row.storage_path as string | null) ?? null
    );
    views.push({
      ...toSubmission(row, gradesBySubmission.get(row.id as string), signedUrl),
      student_name: profile?.full_name || "Unnamed learner",
      student_email: profile?.email ?? "",
    });
  }

  return {
    assignment: toAssignment(
      assignmentRow as Record<string, unknown>,
      views.length,
      views.filter((v) => v.marks_obtained != null).length
    ),
    submissions: views,
  };
}

/** A submission counts as late when it arrived after the due time. */
export function isLate(
  assignment: AssignmentView,
  submission: SubmissionView
): boolean {
  return (
    assignment.due_at != null &&
    new Date(submission.submitted_at).getTime() >
      new Date(assignment.due_at).getTime()
  );
}
