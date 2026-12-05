import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "My Classes" };
export const instant = false;

interface AssignmentRow {
  is_primary: boolean;
  classes: {
    id: string;
    name: string;
    capacity: number | null;
    is_archived: boolean;
    courses: { title: string } | null;
    academic_sessions: { name: string } | null;
  } | null;
}

export default async function TeacherClassesPage() {
  const ctx = await requireRole("teacher");
  const supabase = await createClient();
  const { data } = await supabase
    .from("class_teachers")
    .select(
      "is_primary, classes(id, name, capacity, is_archived, courses(title), academic_sessions(name))"
    )
    .eq("teacher_id", ctx.userId)
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as unknown as AssignmentRow[];
  const classes = rows.filter((r) => r.classes && !r.classes.is_archived);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">My classes</h1>
        <p className="mt-1 text-sm text-ink/70">
          The classes you have been assigned to teach. Open a class to see its
          learners.
        </p>
      </div>

      {classes.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink/70">
            You have not been assigned to any classes yet. Your administrator
            assigns teachers to classes — your classes will appear here as
            soon as that happens.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {classes.map((row) => (
            <Card key={row.classes!.id}>
              <CardContent className="flex flex-col gap-3 pt-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900">{row.classes!.name}</p>
                  <p className="text-xs text-ink/60">
                    {row.classes!.courses?.title ?? "Course"}
                    {row.classes!.academic_sessions?.name
                      ? ` · ${row.classes!.academic_sessions.name}`
                      : ""}
                    {row.is_primary ? " · You are the lead teacher" : ""}
                  </p>
                </div>
                <Button asChild size="sm" variant="gold">
                  <Link href={`/teacher/classes/${row.classes!.id}`}>View learners</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
