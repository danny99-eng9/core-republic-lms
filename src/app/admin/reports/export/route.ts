import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";
import { getPlatformReport } from "@/features/admin/report";

export const instant = false;

function csvCell(value: string | number | null): string {
  if (value == null) return "";
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Per-class report as a CSV download. Admin only. */
export async function GET(): Promise<Response> {
  await requireRole("admin");
  const supabase = await createClient();
  const report = await getPlatformReport(supabase);

  const header = [
    "Class",
    "Course",
    "Learners",
    "Lessons",
    "Assignments",
    "Submissions",
    "Submission rate %",
    "Average grade %",
    "Attendance %",
  ];
  const lines = [
    header.join(","),
    ...report.rows.map((row) =>
      [
        csvCell(row.class_name),
        csvCell(row.course_title),
        row.learners,
        row.lessons,
        row.assignments,
        row.submissions,
        csvCell(row.submission_rate),
        csvCell(row.average_grade),
        csvCell(row.attendance_rate),
      ].join(",")
    ),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="core-republic-class-report.csv"',
    },
  });
}
