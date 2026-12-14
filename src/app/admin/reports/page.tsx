import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { getPlatformReport } from "@/features/admin/report";

export const metadata: Metadata = { title: "Reports" };
export const instant = false;

function pct(value: number | null): string {
  return value == null ? "—" : `${value}%`;
}

export default async function AdminReportsPage() {
  const supabase = await createClient();
  const report = await getPlatformReport(supabase);

  const stats: { label: string; value: number; href?: string }[] = [
    { label: "Learners", value: report.learners },
    { label: "Teachers", value: report.teachers },
    { label: "Programmes", value: report.programmes, href: "/admin/programmes" },
    { label: "Courses", value: report.courses, href: "/admin/courses" },
    { label: "Classes", value: report.classes, href: "/admin/classes" },
    {
      label: "Pending approvals",
      value: report.pending_approvals,
      href: "/admin/approvals",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-navy-900">Reports</h1>
          <p className="mt-1 text-sm text-ink/70">
            Platform totals and a per-class summary of learning activity.
          </p>
        </div>
        <Button asChild size="sm" variant="outline">
          <a href="/admin/reports/export">Download CSV</a>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat) => {
          const card = (
            <Card className="h-full">
              <CardContent className="py-5 text-center">
                <p className="text-3xl font-bold text-navy-900">{stat.value}</p>
                <p className="mt-1 text-xs font-medium text-ink/60">
                  {stat.label}
                </p>
              </CardContent>
            </Card>
          );
          return stat.href ? (
            <Link key={stat.label} href={stat.href} className="block">
              {card}
            </Link>
          ) : (
            <div key={stat.label}>{card}</div>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Classes</CardTitle>
        </CardHeader>
        <CardContent>
          {report.rows.length === 0 ? (
            <p className="py-4 text-center text-sm text-ink/70">
              No classes yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[44rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-navy-100 text-xs uppercase tracking-wide text-ink/50">
                    <th className="py-2 pr-3 font-semibold">Class</th>
                    <th className="py-2 pr-3 font-semibold">Learners</th>
                    <th className="py-2 pr-3 font-semibold">Lessons</th>
                    <th className="py-2 pr-3 font-semibold">Assignments</th>
                    <th className="py-2 pr-3 font-semibold">Submitted</th>
                    <th className="py-2 pr-3 font-semibold">Avg grade</th>
                    <th className="py-2 font-semibold">Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50">
                  {report.rows.map((row) => (
                    <tr key={row.class_id}>
                      <td className="py-2.5 pr-3">
                        <Link
                          href={`/admin/classes/${row.class_id}`}
                          className="font-medium text-navy-900 underline"
                        >
                          {row.class_name}
                        </Link>
                        <span className="block text-xs text-ink/60">
                          {row.course_title}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">{row.learners}</td>
                      <td className="py-2.5 pr-3">{row.lessons}</td>
                      <td className="py-2.5 pr-3">{row.assignments}</td>
                      <td className="py-2.5 pr-3">
                        {row.submissions} ({pct(row.submission_rate)})
                      </td>
                      <td className="py-2.5 pr-3">{pct(row.average_grade)}</td>
                      <td className="py-2.5">{pct(row.attendance_rate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 text-xs text-ink/50">
            Submitted % is submissions received out of assignments × learners.
            Attendance % counts present and late out of marked sessions.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
