import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormNotice } from "@/components/ui/form-notice";
import { formatSessionTime } from "@/features/learning/queries";
import { saveAttendanceAction } from "@/features/notifications/actions";
import type { AttendanceStatus } from "@/features/notifications/queries";

/**
 * Take attendance for one live session. Shared by the admin and teacher
 * routes; `back` is the class page, `pagePath` is this page.
 */
export function AttendanceView({
  classId,
  sessionId,
  back,
  pagePath,
  className,
  sessionTitle,
  startsAt,
  endsAt,
  roster,
  marks,
  notice,
  error,
}: {
  classId: string;
  sessionId: string;
  back: string;
  pagePath: string;
  className: string;
  sessionTitle: string;
  startsAt: string;
  endsAt: string | null;
  roster: { student_id: string; name: string; email: string }[];
  marks: Map<string, AttendanceStatus>;
  notice?: string;
  error?: string;
}) {
  const marked = roster.filter((r) => marks.has(r.student_id)).length;

  return (
    <div className="space-y-6">
      <div>
        <Link href={back} className="text-sm font-medium text-navy-800 underline">
          ← Back to class
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-900">
          Attendance — {sessionTitle}
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          {className} · {formatSessionTime(startsAt)}
          {endsAt ? ` – ${formatSessionTime(endsAt)}` : ""} · {marked} of{" "}
          {roster.length} marked
        </p>
      </div>

      <FormNotice notice={notice} error={error} />

      {roster.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink/70">
            No active learners are enrolled in this class yet.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Mark each learner</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={saveAttendanceAction} className="space-y-4">
              <input type="hidden" name="classId" value={classId} />
              <input type="hidden" name="sessionId" value={sessionId} />
              <input type="hidden" name="back" value={pagePath} />
              <ul className="divide-y divide-navy-50">
                {roster.map((r) => {
                  const current = marks.get(r.student_id);
                  return (
                    <li
                      key={r.student_id}
                      className="flex flex-wrap items-center gap-3 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-navy-900">{r.name}</p>
                        <p className="text-xs text-ink/60">{r.email}</p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        {(
                          [
                            ["present", "Present"],
                            ["late", "Late"],
                            ["absent", "Absent"],
                          ] as const
                        ).map(([value, label]) => (
                          <label
                            key={value}
                            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-navy-200 bg-white px-3 py-1.5 text-sm font-medium text-ink has-checked:border-navy-900 has-checked:bg-navy-900 has-checked:text-white"
                          >
                            <input
                              type="radio"
                              name={`status_${r.student_id}`}
                              value={value}
                              defaultChecked={current === value}
                              className="sr-only"
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Button type="submit" size="sm" variant="gold">
                Save attendance
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
