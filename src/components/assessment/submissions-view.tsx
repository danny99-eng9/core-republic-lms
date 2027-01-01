import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { FormNotice } from "@/components/ui/form-notice";
import { formatSessionTime, formatBytes } from "@/features/learning/queries";
import { materialTypeLabel } from "@/features/learning/material-types";
import { gradeSubmissionAction } from "@/features/assessment/actions";
import {
  isLate,
  type AssignmentView,
  type SubmissionRowView,
} from "@/features/assessment/queries";

/**
 * Submissions & grading for one assignment. Shared by the admin and
 * teacher routes; `back` is the class page, `pagePath` is this page
 * (grade forms return here).
 */
export function SubmissionsView({
  classId,
  back,
  pagePath,
  className,
  assignment,
  submissions,
  roster,
  notice,
  error,
}: {
  classId: string;
  back: string;
  pagePath: string;
  className: string;
  assignment: AssignmentView;
  submissions: SubmissionRowView[];
  roster: { student_id: string; name: string }[];
  notice?: string;
  error?: string;
}) {
  const submittedIds = new Set(submissions.map((s) => s.student_id));
  const notSubmitted = roster.filter((r) => !submittedIds.has(r.student_id));
  const graded = submissions.filter((s) => s.marks_obtained != null);
  const average =
    graded.length > 0
      ? Math.round(
          graded.reduce(
            (sum, s) => sum + ((s.marks_obtained ?? 0) / assignment.max_marks) * 100,
            0
          ) / graded.length
        )
      : null;

  return (
    <div className="space-y-6">
      <div>
        <Link href={back} className="text-sm font-medium text-navy-800 underline">
          ← Back to class
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-900">{assignment.title}</h1>
        <p className="mt-1 text-sm text-ink/70">
          {className} ·{" "}
          {assignment.due_at
            ? `Due ${formatSessionTime(assignment.due_at)}`
            : "No due date"}{" "}
          · Max {assignment.max_marks} marks
          {!assignment.is_published ? " · Draft (learners cannot see it)" : ""}
        </p>
        {assignment.instructions ? (
          <p className="mt-2 whitespace-pre-wrap text-sm text-ink/80">
            {assignment.instructions}
          </p>
        ) : null}
        <p className="mt-3 text-sm font-medium text-navy-900">
          {submissions.length} submitted · {graded.length} graded
          {average != null ? ` · Class average ${average}%` : ""}
          {roster.length > 0 ? ` · ${notSubmitted.length} not yet submitted` : ""}
        </p>
      </div>

      <FormNotice notice={notice} error={error} />

      {submissions.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink/70">
            No submissions yet. When learners submit, their work appears here
            ready to grade.
          </CardContent>
        </Card>
      ) : (
        submissions.map((s) => (
          <Card key={s.id}>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>{s.student_name}</CardTitle>
                {s.marks_obtained != null ? (
                  <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700">
                    Graded {s.marks_obtained} / {assignment.max_marks} (
                    {Math.round((s.marks_obtained / assignment.max_marks) * 100)}%)
                  </span>
                ) : (
                  <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/70">
                    Awaiting grade
                  </span>
                )}
                {isLate(assignment, s) ? (
                  <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                    Late
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-ink/60">
                {s.student_email} · Submitted {formatSessionTime(s.submitted_at)}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {s.body_text ? (
                <div>
                  <h3 className="text-sm font-semibold text-navy-900">Typed answer</h3>
                  <p className="mt-1 whitespace-pre-wrap rounded-lg bg-mist p-3 text-sm text-ink">
                    {s.body_text}
                  </p>
                </div>
              ) : null}
              {s.storage_path ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/70">
                    {materialTypeLabel(s.file_name)}
                  </span>
                  <span className="text-sm font-medium text-navy-900">
                    {s.file_name ?? "Attached file"}
                  </span>
                  {s.size_bytes ? (
                    <span className="text-xs text-ink/60">
                      {formatBytes(s.size_bytes)}
                    </span>
                  ) : null}
                  {s.signed_url ? (
                    <Button asChild size="sm" variant="outline">
                      <a href={s.signed_url} target="_blank" rel="noopener noreferrer">
                        Download
                      </a>
                    </Button>
                  ) : (
                    <span className="text-xs text-ink/60">File unavailable</span>
                  )}
                </div>
              ) : null}

              <form
                action={gradeSubmissionAction}
                className="space-y-3 border-t border-navy-50 pt-4"
              >
                <input type="hidden" name="classId" value={classId} />
                <input type="hidden" name="submissionId" value={s.id} />
                <input type="hidden" name="back" value={pagePath} />
                <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
                  <div>
                    <Label htmlFor={`marks-${s.id}`}>
                      Marks (of {assignment.max_marks})
                    </Label>
                    <Input
                      id={`marks-${s.id}`}
                      name="marks"
                      type="number"
                      min="0"
                      max={assignment.max_marks}
                      step="any"
                      required
                      defaultValue={s.marks_obtained ?? ""}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`feedback-${s.id}`}>Feedback (optional)</Label>
                    <Textarea
                      id={`feedback-${s.id}`}
                      name="feedback"
                      rows={2}
                      defaultValue={s.feedback ?? ""}
                      placeholder="Well done on… Next time, try…"
                      className="mt-1"
                    />
                  </div>
                </div>
                <Button type="submit" size="sm" variant="gold">
                  {s.marks_obtained != null ? "Update grade" : "Save grade"}
                </Button>
              </form>
            </CardContent>
          </Card>
        ))
      )}

      {notSubmitted.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Not yet submitted</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-navy-50">
              {notSubmitted.map((r) => (
                <li key={r.student_id} className="py-2.5 text-sm text-ink/80">
                  {r.name}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
