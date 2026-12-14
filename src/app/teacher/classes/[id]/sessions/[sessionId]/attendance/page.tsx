import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";
import { getSessionAttendance } from "@/features/notifications/queries";
import { AttendanceView } from "@/components/notifications/attendance-view";

export const metadata: Metadata = { title: "Attendance" };
export const instant = false;

export default async function TeacherAttendancePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; sessionId: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id, sessionId } = await params;
  const { notice, error } = await searchParams;
  const ctx = await requireRole("teacher");
  const supabase = await createClient();

  const { data: assignment } = await supabase
    .from("class_teachers")
    .select("class_id, classes(id, name)")
    .eq("teacher_id", ctx.userId)
    .eq("class_id", id)
    .maybeSingle();

  if (!assignment) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-navy-900">Class not available</h1>
        <p className="text-sm text-ink/70">
          You are not assigned to this class.{" "}
          <Link href="/teacher/classes" className="font-medium text-navy-800 underline">
            Back to my classes
          </Link>
        </p>
      </div>
    );
  }

  const klass = (
    assignment as unknown as { classes: { name: string } | null }
  ).classes;

  const [{ data: session }, rosterRes, marks] = await Promise.all([
    supabase
      .from("live_sessions")
      .select("id, class_id, title, starts_at, ends_at")
      .eq("id", sessionId)
      .maybeSingle(),
    supabase
      .from("enrollments")
      .select(
        "student_id, profiles!enrollments_student_id_fkey(full_name, email)"
      )
      .eq("class_id", id)
      .eq("status", "active"),
    getSessionAttendance(supabase, sessionId),
  ]);

  if (!session || session.class_id !== id) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-navy-900">Session not found</h1>
        <p className="text-sm text-ink/70">
          This live session does not exist or has been removed.{" "}
          <Link
            href={`/teacher/classes/${id}`}
            className="font-medium text-navy-800 underline"
          >
            Back to class
          </Link>
        </p>
      </div>
    );
  }

  const roster = ((rosterRes.data ?? []) as unknown as {
    student_id: string;
    profiles: { full_name: string; email: string } | null;
  }[]).map((r) => ({
    student_id: r.student_id,
    name: r.profiles?.full_name || "Unnamed learner",
    email: r.profiles?.email ?? "",
  }));

  return (
    <AttendanceView
      classId={id}
      sessionId={sessionId}
      back={`/teacher/classes/${id}`}
      pagePath={`/teacher/classes/${id}/sessions/${sessionId}/attendance`}
      className={klass?.name ?? "Class"}
      sessionTitle={session.title as string}
      startsAt={session.starts_at as string}
      endsAt={(session.ends_at as string | null) ?? null}
      roster={roster}
      marks={marks}
      notice={notice}
      error={error}
    />
  );
}
