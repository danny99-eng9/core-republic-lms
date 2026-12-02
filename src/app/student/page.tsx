import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Student Dashboard" };
export const instant = false;

interface EnrolmentRow {
  id: string;
  status: string;
  classes: {
    name: string;
    courses: { title: string } | null;
  } | null;
}

export default async function StudentOverviewPage() {
  const ctx = await requireRole("learner");
  const supabase = await createClient();
  const { data } = await supabase
    .from("enrollments")
    .select("id, status, classes(name, courses(title))")
    .eq("student_id", ctx.userId)
    .order("created_at", { ascending: false });
  const enrolments = (data ?? []) as unknown as EnrolmentRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">
          Welcome{ctx.fullName ? `, ${ctx.fullName.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          Your CORE REPUBLIC learning dashboard.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My classes</CardTitle>
        </CardHeader>
        <CardContent>
          {enrolments.length === 0 ? (
            <div className="text-sm text-ink/70">
              <p>
                You are not enrolled in any class yet. When the CORE REPUBLIC
                team enrols you, your classes, lessons, live sessions and
                assignments will appear here.
              </p>
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link href="/courses">Browse the course catalogue</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-navy-50">
              {enrolments.map((e) => (
                <li key={e.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-navy-900">
                      {e.classes?.courses?.title ?? "Course"}
                    </p>
                    <p className="text-sm text-ink/60">{e.classes?.name}</p>
                  </div>
                  <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold capitalize text-gold-800">
                    {e.status}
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
