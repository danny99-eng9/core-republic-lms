import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Class Learners" };
export const instant = false;

interface RosterRow {
  id: string;
  status: "active" | "completed" | "withdrawn";
  created_at: string;
  profiles: { full_name: string; email: string } | null;
}

export default async function TeacherClassDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await requireRole("teacher");
  const supabase = await createClient();

  const { data: assignment } = await supabase
    .from("class_teachers")
    .select("is_primary, classes(id, name, courses(title), academic_sessions(name))")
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
    assignment as unknown as {
      classes: { name: string; courses: { title: string } | null; academic_sessions: { name: string } | null } | null;
    }
  ).classes;

  const { data } = await supabase
    .from("enrollments")
    .select("id, status, created_at, profiles!enrollments_student_id_fkey(full_name, email)")
    .eq("class_id", id)
    .order("created_at", { ascending: true });
  const roster = (data ?? []) as unknown as RosterRow[];
  const active = roster.filter((r) => r.status === "active");

  return (
    <div className="space-y-6">
      <div>
        <Link href="/teacher/classes" className="text-sm font-medium text-navy-800 underline">
          ← My classes
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-900">{klass?.name}</h1>
        <p className="mt-1 text-sm text-ink/70">
          {klass?.courses?.title ?? "Course"}
          {klass?.academic_sessions?.name ? ` · ${klass.academic_sessions.name}` : ""} ·{" "}
          {active.length} active learner{active.length === 1 ? "" : "s"}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Learners in this class</CardTitle>
        </CardHeader>
        <CardContent>
          {roster.length === 0 ? (
            <p className="py-4 text-sm text-ink/70">
              No learners have been enrolled in this class yet.
            </p>
          ) : (
            <ul className="divide-y divide-navy-50">
              {roster.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-2 py-3">
                  <span className="font-medium text-navy-900">
                    {r.profiles?.full_name || "Unnamed learner"}
                  </span>
                  <span
                    className={
                      r.status === "active"
                        ? "rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 capitalize"
                        : "rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/60 capitalize"
                    }
                  >
                    {r.status}
                  </span>
                  <span className="text-sm text-ink/60">{r.profiles?.email}</span>
                  <span className="ml-auto text-xs text-ink/50">
                    Enrolled{" "}
                    {new Date(r.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
