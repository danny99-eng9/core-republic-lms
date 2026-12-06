import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "My Learning" };
export const instant = false;

interface MyEnrollmentRow {
  id: string;
  status: "active" | "completed" | "withdrawn";
  created_at: string;
  classes: {
    id: string;
    name: string;
    is_archived: boolean;
    courses: { title: string; programs: { name: string } | null } | null;
    academic_sessions: { name: string } | null;
  } | null;
}

export default async function StudentCoursesPage() {
  const ctx = await requireRole("learner");
  const supabase = await createClient();
  const { data } = await supabase
    .from("enrollments")
    .select(
      "id, status, created_at, classes(id, name, is_archived, courses(title, programs(name)), academic_sessions(name))"
    )
    .eq("student_id", ctx.userId)
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as unknown as MyEnrollmentRow[];
  const mine = rows.filter((r) => r.classes && !r.classes.is_archived);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">My learning</h1>
        <p className="mt-1 text-sm text-ink/70">
          The classes you are enrolled in. Lessons and live class links will
          appear here as your teachers publish them.
        </p>
      </div>

      {mine.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 py-10 text-center">
            <p className="text-sm text-ink/70">
              You are not enrolled in any class yet. Browse the course
              catalogue — once you choose a course, the CORE REPUBLIC team
              will place you in a class.
            </p>
            <Button asChild variant="gold">
              <Link href="/courses">Browse courses</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {mine.map((row) => (
            <Card key={row.id}>
              <CardContent className="flex flex-col gap-2 pt-6">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-navy-900">
                    {row.classes!.courses?.title ?? "Course"}
                  </p>
                  <span
                    className={
                      row.status === "active"
                        ? "rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 capitalize"
                        : "rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/60 capitalize"
                    }
                  >
                    {row.status}
                  </span>
                </div>
                <p className="text-sm text-ink/70">
                  Class: {row.classes!.name}
                  {row.classes!.courses?.programs?.name
                    ? ` · ${row.classes!.courses.programs.name}`
                    : ""}
                  {row.classes!.academic_sessions?.name
                    ? ` · ${row.classes!.academic_sessions.name}`
                    : ""}
                </p>
                <p className="text-xs text-ink/50">
                  Enrolled{" "}
                  {new Date(row.created_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
                <div>
                  <Button asChild size="sm" variant="gold">
                    <Link href={`/student/classes/${row.classes!.id}`}>
                      Open class — lessons &amp; live sessions
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
