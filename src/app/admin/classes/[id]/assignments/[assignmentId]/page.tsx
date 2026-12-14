import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAssignmentWithSubmissions } from "@/features/assessment/queries";
import { SubmissionsView } from "@/components/assessment/submissions-view";

export const metadata: Metadata = { title: "Submissions & Grading" };
export const instant = false;

export default async function AdminAssignmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; assignmentId: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id, assignmentId } = await params;
  const { notice, error } = await searchParams;
  const supabase = await createClient();

  const [{ data: klass }, detail, rosterRes] = await Promise.all([
    supabase.from("classes").select("id, name").eq("id", id).maybeSingle(),
    getAssignmentWithSubmissions(supabase, assignmentId),
    supabase
      .from("enrollments")
      .select(
        "student_id, profiles!enrollments_student_id_fkey(full_name)"
      )
      .eq("class_id", id)
      .eq("status", "active"),
  ]);

  if (!klass || !detail || detail.assignment.class_id !== id) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-navy-900">Assignment not found</h1>
        <p className="text-sm text-ink/70">
          This assignment does not exist or has been removed.{" "}
          <Link
            href={`/admin/classes/${id}`}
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
    profiles: { full_name: string } | null;
  }[]).map((r) => ({
    student_id: r.student_id,
    name: r.profiles?.full_name || "Unnamed learner",
  }));

  return (
    <SubmissionsView
      classId={id}
      back={`/admin/classes/${id}`}
      pagePath={`/admin/classes/${id}/assignments/${assignmentId}`}
      className={klass.name as string}
      assignment={detail.assignment}
      submissions={detail.submissions}
      roster={roster}
      notice={notice}
      error={error}
    />
  );
}
