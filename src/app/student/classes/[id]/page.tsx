import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";
import {
  getLessonsWithMaterials,
  getLiveSessions,
  getMeetingUrl,
  formatSessionTime,
  formatBytes,
} from "@/features/learning/queries";
import { toggleLessonCompleteAction } from "@/features/learning/actions";
import { isRecordingLink, materialTypeLabel } from "@/features/learning/material-types";
import { FormNotice } from "@/components/ui/form-notice";
import { getStudentAssignments } from "@/features/assessment/queries";
import { StudentAssignmentsSection } from "@/components/assessment/student-assignments";
import {
  getStudentAnnouncements,
  getStudentAttendanceSummary,
} from "@/features/notifications/queries";
import { StudentAnnouncementsList } from "@/components/notifications/announcements-section";

export const metadata: Metadata = { title: "My Class" };
export const instant = false;

export default async function StudentClassPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const { notice, error } = await searchParams;
  const ctx = await requireRole("learner");
  const supabase = await createClient();

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id, status, classes(id, name, courses(title, programs(name)), academic_sessions(name))")
    .eq("student_id", ctx.userId)
    .eq("class_id", id)
    .maybeSingle();

  if (!enrollment) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-navy-900">Class not available</h1>
        <p className="text-sm text-ink/70">
          You are not enrolled in this class.{" "}
          <Link href="/student/courses" className="font-medium text-navy-800 underline">
            Back to my learning
          </Link>
        </p>
      </div>
    );
  }

  const klass = (
    enrollment as unknown as {
      classes: {
        name: string;
        courses: { title: string; programs: { name: string } | null } | null;
        academic_sessions: { name: string } | null;
      } | null;
    }
  ).classes;

  const [
    meetingUrl,
    lessons,
    sessions,
    progressRes,
    assignmentItems,
    announcements,
    attendance,
  ] = await Promise.all([
      getMeetingUrl(supabase, id),
      getLessonsWithMaterials(supabase, id),
      getLiveSessions(supabase, id),
      supabase
        .from("lesson_progress")
        .select("lesson_id")
        .eq("student_id", ctx.userId),
      getStudentAssignments(supabase, id, ctx.userId),
      getStudentAnnouncements(supabase, id),
      getStudentAttendanceSummary(supabase, id, ctx.userId),
    ]);
  const completed = new Set((progressRes.data ?? []).map((p) => p.lesson_id as string));
  const doneCount = lessons.filter((l) => completed.has(l.id)).length;
  const pct = lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0;

  // eslint-disable-next-line react-hooks/purity -- server component: request-time “now” is intended
  const now = Date.now();
  const upcoming = sessions.filter((s) => new Date(s.ends_at ?? s.starts_at).getTime() >= now);
  const next = upcoming[0];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/student/courses" className="text-sm font-medium text-navy-800 underline">
          ← My learning
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-900">
          {klass?.courses?.title ?? "Course"}
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          Class: {klass?.name}
          {klass?.courses?.programs?.name ? ` · ${klass.courses.programs.name}` : ""}
          {klass?.academic_sessions?.name ? ` · ${klass.academic_sessions.name}` : ""}
        </p>
        {lessons.length > 0 ? (
          <div className="mt-4 max-w-md">
            <p className="text-xs font-medium text-ink/70">
              Your progress: {doneCount} of {lessons.length} lessons completed ({pct}%)
            </p>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-navy-100">
              <div className="h-full rounded-full bg-gold-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
        ) : null}
        {attendance.marked > 0 ? (
          <p className="mt-3 text-xs font-medium text-ink/70">
            Attendance: present or late at {attendance.present + attendance.late}{" "}
            of {attendance.marked} marked session
            {attendance.marked === 1 ? "" : "s"} ({attendance.percent}%)
          </p>
        ) : null}
      </div>

      <FormNotice notice={notice} error={error} />

      <StudentAnnouncementsList announcements={announcements} />

      <Card>
        <CardHeader>
          <CardTitle>Live classes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcoming.length === 0 ? (
            <p className="text-sm text-ink/70">
              No live sessions are scheduled right now. Your teacher will add them here.
            </p>
          ) : (
            <>
              {next && meetingUrl ? (
                <div className="flex flex-wrap items-center gap-3 rounded-lg bg-navy-900 px-4 py-3 text-white">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">Next: {next.title}</p>
                    <p className="text-xs text-white/75">{formatSessionTime(next.starts_at)} (Nigerian time)</p>
                  </div>
                  <Button asChild variant="gold" size="sm">
                    <a href={meetingUrl} target="_blank" rel="noopener noreferrer">
                      Join class
                    </a>
                  </Button>
                </div>
              ) : null}
              <ul className="divide-y divide-navy-50">
                {upcoming.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-2 py-2.5">
                    <span className="font-medium text-navy-900">{s.title}</span>
                    <span className="text-xs text-ink/60">
                      {formatSessionTime(s.starts_at)}
                      {s.ends_at ? ` – ${formatSessionTime(s.ends_at)}` : ""}
                    </span>
                    {s.notes ? <span className="text-xs text-ink/60">· {s.notes}</span> : null}
                    {meetingUrl ? (
                      <span className="ml-auto">
                        <Button asChild size="sm" variant="outline">
                          <a href={meetingUrl} target="_blank" rel="noopener noreferrer">
                            Join
                          </a>
                        </Button>
                      </span>
                    ) : (
                      <span className="ml-auto text-xs text-ink/60">Meet link coming soon</span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>

      {lessons.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink/70">
            Your teacher has not added lessons yet. They will appear here as
            they are published.
          </CardContent>
        </Card>
      ) : (
        lessons.map((lesson, index) => {
          const done = completed.has(lesson.id);
          return (
            <Card key={lesson.id} className={done ? "border-emerald-200" : undefined}>
              <CardHeader>
                <div className="flex flex-wrap items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <CardTitle>
                      {index + 1}. {lesson.title}
                      {done ? (
                        <span className="ml-2 rounded-full bg-emerald-50 px-2.5 py-0.5 align-middle text-xs font-semibold text-emerald-800">
                          Completed
                        </span>
                      ) : null}
                    </CardTitle>
                    {lesson.description ? (
                      <p className="mt-1 text-sm text-ink/70">{lesson.description}</p>
                    ) : null}
                  </div>
                  <form action={toggleLessonCompleteAction}>
                    <input type="hidden" name="lessonId" value={lesson.id} />
                    <Button type="submit" size="sm" variant={done ? "outline" : "gold"}>
                      {done ? "Mark as not done" : "Mark as completed"}
                    </Button>
                  </form>
                </div>
              </CardHeader>
              <CardContent>
                {lesson.materials.length === 0 ? (
                  <p className="text-sm text-ink/70">No materials for this lesson yet.</p>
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
                        <span className="ml-auto">
                          {m.kind === "file" ? (
                            m.signed_url ? (
                              <Button asChild size="sm" variant="gold">
                                <a href={m.signed_url} target="_blank" rel="noopener noreferrer">
                                  Download
                                </a>
                              </Button>
                            ) : (
                              <span className="text-xs text-ink/60">File unavailable</span>
                            )
                          ) : m.url ? (
                            <Button asChild size="sm" variant="gold">
                              <a href={m.url} target="_blank" rel="noopener noreferrer">
                                {isRecordingLink(m.url) ? "Watch recording" : "Open"}
                              </a>
                            </Button>
                          ) : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          );
        })
      )}

      <StudentAssignmentsSection
        classId={id}
        studentId={ctx.userId}
        back={`/student/classes/${id}`}
        items={assignmentItems}
      />
    </div>
  );
}
