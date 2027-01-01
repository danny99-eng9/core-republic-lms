import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatSessionTime, formatBytes } from "@/features/learning/queries";
import { materialTypeLabel } from "@/features/learning/material-types";
import {
  isLate,
  type StudentAssignmentView,
} from "@/features/assessment/queries";
import { SubmissionForm } from "@/components/assessment/submission-form";

/**
 * The student's assignments in a class: instructions, submission form,
 * and — once graded — the result and teacher feedback.
 */
export function StudentAssignmentsSection({
  classId,
  studentId,
  back,
  items,
}: {
  classId: string;
  studentId: string;
  back: string;
  items: StudentAssignmentView[];
}) {
  const graded = items.filter((i) => i.submission?.marks_obtained != null);
  const average =
    graded.length > 0
      ? Math.round(
          graded.reduce(
            (sum, i) =>
              sum +
              ((i.submission?.marks_obtained ?? 0) / i.assignment.max_marks) *
                100,
            0
          ) / graded.length
        )
      : null;

  return (
    <>
      <div className="flex flex-wrap items-baseline gap-3 pt-2">
        <h2 className="text-lg font-bold text-navy-900">Assignments</h2>
        {average != null ? (
          <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700">
            Your average so far: {average}%
          </span>
        ) : null}
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink/70">
            No assignments yet. When your teacher sets one, it will appear
            here for you to submit.
          </CardContent>
        </Card>
      ) : (
        items.map(({ assignment: a, submission: s }) => {
          const isGraded = s?.marks_obtained != null;
          return (
            <Card key={a.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>{a.title}</CardTitle>
                  {isGraded ? (
                    <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700">
                      Graded {s?.marks_obtained} / {a.max_marks} (
                      {Math.round(((s?.marks_obtained ?? 0) / a.max_marks) * 100)}
                      %)
                    </span>
                  ) : s ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      Submitted
                    </span>
                  ) : (
                    <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/70">
                      Not submitted
                    </span>
                  )}
                  {s && isLate(a, s) ? (
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                      Late
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-ink/60">
                  {a.due_at
                    ? `Due ${formatSessionTime(a.due_at)}`
                    : "No due date"}{" "}
                  · Max {a.max_marks} marks
                  {s ? ` · Submitted ${formatSessionTime(s.submitted_at)}` : ""}
                </p>
                {a.instructions ? (
                  <p className="whitespace-pre-wrap text-sm text-ink/80">
                    {a.instructions}
                  </p>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-4">
                {isGraded ? (
                  <div className="rounded-lg bg-gold-50 p-4">
                    <p className="text-sm font-semibold text-navy-900">
                      Your result: {s?.marks_obtained} of {a.max_marks} marks (
                      {Math.round(((s?.marks_obtained ?? 0) / a.max_marks) * 100)}
                      %)
                    </p>
                    {s?.feedback ? (
                      <p className="mt-2 whitespace-pre-wrap text-sm text-ink">
                        <span className="font-medium text-navy-900">
                          Teacher feedback:{" "}
                        </span>
                        {s?.feedback}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {s?.body_text ? (
                  <div>
                    <h3 className="text-sm font-semibold text-navy-900">
                      Your submitted answer
                    </h3>
                    <p className="mt-1 whitespace-pre-wrap rounded-lg bg-mist p-3 text-sm text-ink">
                      {s.body_text}
                    </p>
                  </div>
                ) : null}
                {s?.storage_path ? (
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
                    ) : null}
                  </div>
                ) : null}

                {!isGraded && (!s || a.allow_resubmission) ? (
                  <div className={s ? "border-t border-navy-50 pt-4" : undefined}>
                    {s ? (
                      <p className="mb-3 text-sm text-ink/70">
                        You can update your submission until it is graded.
                      </p>
                    ) : null}
                    <SubmissionForm
                      classId={classId}
                      assignmentId={a.id}
                      studentId={studentId}
                      back={back}
                      initialBody={s?.body_text ?? ""}
                      hasExistingFile={Boolean(s?.storage_path)}
                      submitLabel={s ? "Resubmit assignment" : "Submit assignment"}
                    />
                  </div>
                ) : null}
                {!isGraded && s && !a.allow_resubmission ? (
                  <p className="text-sm text-ink/70">
                    Your submission is in. Resubmission is not allowed for
                    this assignment.
                  </p>
                ) : null}
              </CardContent>
            </Card>
          );
        })
      )}
    </>
  );
}
