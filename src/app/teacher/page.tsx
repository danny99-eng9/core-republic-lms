import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Teacher Dashboard" };
export const instant = false;

interface AssignmentRow {
  id: string;
  is_primary: boolean;
  classes: {
    name: string;
    courses: { title: string } | null;
  } | null;
}

export default async function TeacherOverviewPage() {
  const ctx = await requireRole("teacher");
  const supabase = await createClient();
  const { data } = await supabase
    .from("class_teachers")
    .select("id, is_primary, classes(name, courses(title))")
    .eq("teacher_id", ctx.userId);
  const assignments = (data ?? []) as unknown as AssignmentRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">
          Welcome{ctx.fullName ? `, ${ctx.fullName.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          Your assigned classes at CORE REPUBLIC.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assigned classes</CardTitle>
        </CardHeader>
        <CardContent>
          {assignments.length === 0 ? (
            <p className="text-sm text-ink/70">
              You have not been assigned to any class yet. The administrator
              assigns teachers to classes; your classes will appear here once
              assigned.
            </p>
          ) : (
            <ul className="divide-y divide-navy-50">
              {assignments.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-navy-900">
                      {a.classes?.courses?.title ?? "Course"}
                    </p>
                    <p className="text-sm text-ink/60">{a.classes?.name}</p>
                  </div>
                  {a.is_primary ? (
                    <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-gold-800">
                      Primary teacher
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
