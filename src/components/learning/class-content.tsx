import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { MaterialUploadForm } from "@/components/learning/material-upload";
import {
  formatSessionTime,
  formatBytes,
  type LessonView,
  type LiveSessionView,
} from "@/features/learning/queries";
import {
  setMeetingLinkAction,
  saveLessonAction,
  deleteLessonAction,
  moveLessonAction,
  addLinkMaterialAction,
  deleteMaterialAction,
  saveLiveSessionAction,
  deleteLiveSessionAction,
} from "@/features/learning/actions";
import { isRecordingLink, materialTypeLabel } from "@/features/learning/material-types";
import {
  saveAssignmentAction,
  deleteAssignmentAction,
} from "@/features/assessment/actions";
import type { AssignmentView } from "@/features/assessment/queries";

/**
 * The class content manager — standing Meet link, live-session scheduling,
 * lessons and materials. Shared by the teacher's class page and the admin's
 * class page so both can run a class end to end; `back` is the page the
 * forms return to.
 */

export function LiveClassSection({
  classId,
  back,
  meetingUrl,
  sessions,
}: {
  classId: string;
  back: string;
  meetingUrl: string | null;
  sessions: LiveSessionView[];
}) {
  // eslint-disable-next-line react-hooks/purity -- server component: request-time "now" is intended
  const now = Date.now();
  const upcoming = sessions.filter((s) => new Date(s.ends_at ?? s.starts_at).getTime() >= now);
  const past = sessions
    .filter((s) => new Date(s.ends_at ?? s.starts_at).getTime() < now)
    .slice(-5)
    .reverse();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Live class (Google Meet)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <p className="text-sm text-ink/70">
            This class has <strong>one standing Meet link</strong> — every live session uses it.
            Create it once in Google Meet (“New meeting” → “Create a meeting for later”), paste it
            here, and your learners will see a Join button for each session you schedule.
          </p>
          <form action={setMeetingLinkAction} className="mt-3 flex flex-wrap items-end gap-3">
            <input type="hidden" name="classId" value={classId} />
            <input type="hidden" name="back" value={back} />
            <div className="min-w-56 flex-1">
              <Label htmlFor="meetingUrl">Standing Meet link</Label>
              <Input
                id="meetingUrl"
                name="meetingUrl"
                type="url"
                inputMode="url"
                defaultValue={meetingUrl ?? ""}
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                className="mt-1"
              />
            </div>
            <Button type="submit" variant="gold" size="sm">
              {meetingUrl ? "Update link" : "Save link"}
            </Button>
            {meetingUrl ? (
              <Button asChild variant="outline" size="sm">
                <a href={meetingUrl} target="_blank" rel="noopener noreferrer">
                  Open Meet
                </a>
              </Button>
            ) : null}
          </form>
        </div>

        <div className="border-t border-navy-50 pt-4">
          <h3 className="text-sm font-semibold text-navy-900">Schedule a live session</h3>
          <form action={saveLiveSessionAction} className="mt-3 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="classId" value={classId} />
            <input type="hidden" name="back" value={back} />
            <div>
              <Label htmlFor="sessionTitle">Session title</Label>
              <Input id="sessionTitle" name="title" required placeholder="e.g. Fractions — live practice" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="notes">Notes (optional)</Label>
              <Input id="notes" name="notes" placeholder="e.g. Bring your workbook" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="startsDate">Session date</Label>
              <Input id="startsDate" name="startsDate" type="date" required className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="startsTime">Start time</Label>
                <Input id="startsTime" name="startsTime" type="time" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="endsTime">End time (optional)</Label>
                <Input id="endsTime" name="endsTime" type="time" className="mt-1" />
              </div>
            </div>
            <p className="-mt-1 text-xs text-ink/60 sm:col-span-2">
              Times are Nigerian time (WAT). For repeating sessions, the date is the
              first session&apos;s date — every session in the run uses this same start
              and end time on its own day.
            </p>
            <div className="sm:col-span-2">
              <Label>Repeat on these days (optional)</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {[
                  { value: 1, label: "Mon" },
                  { value: 2, label: "Tue" },
                  { value: 3, label: "Wed" },
                  { value: 4, label: "Thu" },
                  { value: 5, label: "Fri" },
                  { value: 6, label: "Sat" },
                  { value: 0, label: "Sun" },
                ].map((day) => (
                  <label
                    key={day.value}
                    className="flex cursor-pointer items-center gap-1.5 rounded-full border border-navy-200 bg-white px-3 py-1.5 text-sm font-medium text-ink has-checked:border-navy-900 has-checked:bg-navy-900 has-checked:text-white"
                  >
                    <input
                      type="checkbox"
                      name="repeatDays"
                      value={day.value}
                      className="sr-only"
                    />
                    {day.label}
                  </label>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-ink">
                <Label htmlFor="repeatWeeks">Repeat for</Label>
                <select
                  id="repeatWeeks"
                  name="repeatWeeks"
                  defaultValue="4"
                  className="flex h-10 rounded-lg border border-navy-100 bg-white px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                >
                  {[1, 2, 3, 4, 6, 8, 10, 12].map((w) => (
                    <option key={w} value={w}>
                      {w} week{w === 1 ? "" : "s"}
                    </option>
                  ))}
                </select>
                <span className="text-ink/60">
                  — tick the class days above and every matching day gets its own session, each one
                  cancellable on its own. Leave all days unticked for a one-off session.
                </span>
              </div>
            </div>
            <div>
              <Button type="submit" variant="gold" size="sm">
                Schedule session
              </Button>
            </div>
          </form>
        </div>

        {upcoming.length > 0 ? (
          <div className="border-t border-navy-50 pt-4">
            <h3 className="text-sm font-semibold text-navy-900">Upcoming sessions</h3>
            <ul className="mt-2 divide-y divide-navy-50">
              {upcoming.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center gap-2 py-2.5">
                  <span className="font-medium text-navy-900">{s.title}</span>
                  <span className="text-xs text-ink/60">
                    {formatSessionTime(s.starts_at)}
                    {s.ends_at ? ` – ${formatSessionTime(s.ends_at)}` : ""}
                  </span>
                  {s.notes ? <span className="text-xs text-ink/60">· {s.notes}</span> : null}
                  <span className="ml-auto flex gap-1.5">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`${back}/sessions/${s.id}/attendance`}>
                        Attendance
                      </Link>
                    </Button>
                  </span>
                  <form action={deleteLiveSessionAction}>
                    <input type="hidden" name="classId" value={classId} />
                    <input type="hidden" name="sessionId" value={s.id} />
                    <input type="hidden" name="back" value={back} />
                    <Button type="submit" size="sm" variant="danger">
                      Cancel session
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="border-t border-navy-50 pt-4 text-sm text-ink/70">
            No upcoming sessions scheduled.
          </p>
        )}
        {past.length > 0 ? (
          <div>
            <h3 className="text-sm font-semibold text-ink/60">Recent past sessions</h3>
            <ul className="mt-1 space-y-1">
              {past.map((s) => (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center gap-2 py-1 text-sm text-ink/60"
                >
                  <span>
                    {s.title} · {formatSessionTime(s.starts_at)}
                  </span>
                  <Button asChild size="sm" variant="outline" className="ml-auto">
                    <Link href={`${back}/sessions/${s.id}/attendance`}>
                      Attendance
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function LessonsSection({
  classId,
  back,
  lessons,
  editingLessonId,
}: {
  classId: string;
  back: string;
  lessons: LessonView[];
  editingLessonId?: string;
}) {
  const editingLesson = editingLessonId
    ? lessons.find((l) => l.id === editingLessonId)
    : undefined;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>
            {editingLesson ? `Edit lesson “${editingLesson.title}”` : "Lessons & materials — add a lesson"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={saveLessonAction} className="space-y-4">
            <input type="hidden" name="classId" value={classId} />
            <input type="hidden" name="back" value={back} />
            {editingLesson ? <input type="hidden" name="lessonId" value={editingLesson.id} /> : null}
            <div>
              <Label htmlFor="lessonTitle">Lesson title</Label>
              <Input
                id="lessonTitle"
                name="title"
                required
                defaultValue={editingLesson?.title ?? ""}
                placeholder="e.g. Lesson 1 — Introduction to Fractions"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="lessonDescription">Description (optional)</Label>
              <Textarea
                id="lessonDescription"
                name="description"
                defaultValue={editingLesson?.description ?? ""}
                className="mt-1"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="gold" size="sm">
                {editingLesson ? "Save lesson" : "Add lesson"}
              </Button>
              {editingLesson ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={back}>Cancel</Link>
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {lessons.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink/70">
            No lessons yet. Add the first lesson above, then upload its notes and materials.
          </CardContent>
        </Card>
      ) : (
        lessons.map((lesson, index) => (
          <Card key={lesson.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start gap-2">
                <div className="min-w-0 flex-1">
                  <CardTitle>
                    {index + 1}. {lesson.title}
                  </CardTitle>
                  {lesson.description ? (
                    <p className="mt-1 text-sm text-ink/70">{lesson.description}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <form action={moveLessonAction}>
                    <input type="hidden" name="classId" value={classId} />
                    <input type="hidden" name="lessonId" value={lesson.id} />
                    <input type="hidden" name="direction" value="up" />
                    <input type="hidden" name="back" value={back} />
                    <Button type="submit" size="sm" variant="outline" disabled={index === 0} aria-label="Move lesson up">
                      ↑
                    </Button>
                  </form>
                  <form action={moveLessonAction}>
                    <input type="hidden" name="classId" value={classId} />
                    <input type="hidden" name="lessonId" value={lesson.id} />
                    <input type="hidden" name="direction" value="down" />
                    <input type="hidden" name="back" value={back} />
                    <Button type="submit" size="sm" variant="outline" disabled={index === lessons.length - 1} aria-label="Move lesson down">
                      ↓
                    </Button>
                  </form>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`${back}?editLesson=${lesson.id}`}>Edit</Link>
                  </Button>
                  <form action={deleteLessonAction}>
                    <input type="hidden" name="classId" value={classId} />
                    <input type="hidden" name="lessonId" value={lesson.id} />
                    <input type="hidden" name="back" value={back} />
                    <Button type="submit" size="sm" variant="danger">
                      Delete
                    </Button>
                  </form>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {lesson.materials.length === 0 ? (
                <p className="text-sm text-ink/70">No materials yet for this lesson.</p>
              ) : (
                <ul className="divide-y divide-navy-50">
                  {lesson.materials.map((m) => (
                    <li key={m.id} className="flex flex-wrap items-center gap-2 py-2.5">
                      <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/70">
                        {m.kind === "file"
                          ? materialTypeLabel(m.file_name)
                          : isRecordingLink(m.url)
                            ? "Recording"
                            : "Link"}
                      </span>
                      <span className="font-medium text-navy-900">{m.title}</span>
                      {m.kind === "file" && m.size_bytes ? (
                        <span className="text-xs text-ink/60">{formatBytes(m.size_bytes)}</span>
                      ) : null}
                      <span className="ml-auto flex gap-2">
                        {m.kind === "file" && m.signed_url ? (
                          <Button asChild size="sm" variant="outline">
                            <a href={m.signed_url} target="_blank" rel="noopener noreferrer">
                              Download
                            </a>
                          </Button>
                        ) : null}
                        {m.kind === "link" && m.url ? (
                          <Button asChild size="sm" variant="outline">
                            <a href={m.url} target="_blank" rel="noopener noreferrer">
                              {isRecordingLink(m.url) ? "Watch recording" : "Open link"}
                            </a>
                          </Button>
                        ) : null}
                        <form action={deleteMaterialAction}>
                          <input type="hidden" name="materialId" value={m.id} />
                          <input type="hidden" name="back" value={back} />
                          <Button type="submit" size="sm" variant="danger">
                            Delete
                          </Button>
                        </form>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="grid gap-5 border-t border-navy-50 pt-4 lg:grid-cols-2">
                <div>
                  <h4 className="text-sm font-semibold text-navy-900">Add a link or class recording</h4>
                  <form action={addLinkMaterialAction} className="mt-2 space-y-2">
                    <input type="hidden" name="lessonId" value={lesson.id} />
                    <input type="hidden" name="back" value={back} />
                    <Input name="title" required placeholder="Title — e.g. Watch: Fractions explained" aria-label="Link title" />
                    <Input name="url" type="url" required placeholder="https://…" aria-label="Link address" />
                    <Button type="submit" size="sm" variant="outline">
                      Add link
                    </Button>
                  </form>
                  <p className="mt-2 text-xs text-ink/60">
                    Class recording? Paste the YouTube (unlisted), Google Drive,
                    Vimeo or Loom link — students will see a Watch recording button.
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-navy-900">Upload notes / a file</h4>
                  <div className="mt-2">
                    <MaterialUploadForm classId={classId} lessonId={lesson.id} back={back} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </>
  );
}

/** Due date/time input defaults, in Nigerian time (UTC+1, no DST). */
function dueInputValues(dueAt: string | null): { date: string; time: string } {
  if (!dueAt) return { date: "", time: "" };
  const lagos = new Date(new Date(dueAt).getTime() + 60 * 60 * 1000);
  const iso = lagos.toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

export function AssignmentsSection({
  classId,
  back,
  assignments,
  editingAssignmentId,
}: {
  classId: string;
  back: string;
  assignments: AssignmentView[];
  editingAssignmentId?: string;
}) {
  const editing = editingAssignmentId
    ? assignments.find((a) => a.id === editingAssignmentId)
    : undefined;
  const due = dueInputValues(editing?.due_at ?? null);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>
            {editing
              ? `Edit assignment “${editing.title}”`
              : "Assignments — set an assignment"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={saveAssignmentAction} className="space-y-4">
            <input type="hidden" name="classId" value={classId} />
            <input type="hidden" name="back" value={back} />
            {editing ? (
              <input type="hidden" name="assignmentId" value={editing.id} />
            ) : null}
            <div>
              <Label htmlFor="assignmentTitle">Assignment title</Label>
              <Input
                id="assignmentTitle"
                name="title"
                required
                defaultValue={editing?.title ?? ""}
                placeholder="e.g. Homework 1 — Fractions practice"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="assignmentInstructions">
                Instructions (optional)
              </Label>
              <Textarea
                id="assignmentInstructions"
                name="instructions"
                rows={4}
                defaultValue={editing?.instructions ?? ""}
                placeholder="What should learners do? They can type their answer and/or attach a file (PDF, Word, image…)."
                className="mt-1"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="assignmentDueDate">Due date (optional)</Label>
                <Input
                  id="assignmentDueDate"
                  name="dueDate"
                  type="date"
                  defaultValue={due.date}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="assignmentDueTime">Due time</Label>
                <Input
                  id="assignmentDueTime"
                  name="dueTime"
                  type="time"
                  defaultValue={due.time}
                  className="mt-1"
                />
                <p className="mt-1 text-xs text-ink/60">
                  Nigerian time. Empty means end of day.
                </p>
              </div>
              <div>
                <Label htmlFor="assignmentMaxMarks">Maximum marks</Label>
                <Input
                  id="assignmentMaxMarks"
                  name="maxMarks"
                  type="number"
                  min="1"
                  step="any"
                  required
                  defaultValue={editing?.max_marks ?? 100}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  name="isPublished"
                  defaultChecked={editing ? editing.is_published : true}
                  className="h-4 w-4 accent-navy-900"
                />
                Published — learners can see and submit it
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  name="allowResubmission"
                  defaultChecked={editing ? editing.allow_resubmission : true}
                  className="h-4 w-4 accent-navy-900"
                />
                Allow resubmission before grading
              </label>
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="gold" size="sm">
                {editing ? "Save assignment" : "Set assignment"}
              </Button>
              {editing ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={back}>Cancel</Link>
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink/70">
            No assignments yet. Set the first one above — learners submit from
            their class page, and you grade here.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Assignments in this class</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-navy-50">
              {assignments.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center gap-2 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-navy-900">
                      {a.title}{" "}
                      {!a.is_published ? (
                        <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/70">
                          Draft
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-xs text-ink/60">
                      {a.due_at
                        ? `Due ${formatSessionTime(a.due_at)}`
                        : "No due date"}{" "}
                      · Max {a.max_marks} marks · {a.submission_count}{" "}
                      submitted · {a.graded_count} graded
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    <Button asChild size="sm" variant="gold">
                      <Link href={`${back}/assignments/${a.id}`}>
                        Submissions &amp; grading
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`${back}?editAssignment=${a.id}`}>Edit</Link>
                    </Button>
                    <form action={deleteAssignmentAction}>
                      <input type="hidden" name="classId" value={classId} />
                      <input type="hidden" name="assignmentId" value={a.id} />
                      <input type="hidden" name="back" value={back} />
                      <Button type="submit" size="sm" variant="danger">
                        Delete
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </>
  );
}
