import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { FormNotice } from "@/components/ui/form-notice";
import { createClient } from "@/lib/supabase/server";
import {
  saveClassAction,
  saveSessionAction,
  setCurrentSessionAction,
  deleteSessionAction,
  toggleClassArchivedAction,
  deleteClassAction,
} from "@/features/admin/learning-actions";

export const metadata: Metadata = { title: "Classes & Sessions" };
export const instant = false;

const selectClass =
  "mt-1 flex h-11 w-full rounded-lg border border-navy-100 bg-white px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500";

interface SessionRow {
  id: string;
  name: string;
  starts_on: string | null;
  ends_on: string | null;
  is_current: boolean;
}

interface ClassRow {
  id: string;
  name: string;
  capacity: number | null;
  is_archived: boolean;
  course_id: string;
  academic_session_id: string | null;
  courses: { title: string } | null;
  academic_sessions: { name: string } | null;
}

function formatDate(value: string | null): string {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function AdminClassesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; notice?: string; error?: string; delete?: string }>;
}) {
  const { edit, notice, error, delete: deleteId } = await searchParams;
  const supabase = await createClient();
  const [sessionsRes, classesRes, coursesRes] = await Promise.all([
    supabase
      .from("academic_sessions")
      .select("id, name, starts_on, ends_on, is_current")
      .order("created_at", { ascending: false }),
    supabase
      .from("classes")
      .select("id, name, capacity, is_archived, course_id, academic_session_id, courses(title), academic_sessions(name)")
      .order("created_at", { ascending: false }),
    supabase.from("courses").select("id, title").eq("is_archived", false).order("title"),
  ]);
  const sessions = (sessionsRes.data ?? []) as SessionRow[];
  const classes = (classesRes.data ?? []) as unknown as ClassRow[];
  const courses = (coursesRes.data ?? []) as { id: string; title: string }[];
  const editing = edit ? classes.find((c) => c.id === edit) : undefined;
  const deleting = deleteId ? classes.find((c) => c.id === deleteId) : undefined;

  // Full wipe counts for the delete confirmation — deleting a class
  // cascades to everything inside it.
  const wipe = {
    learners: 0,
    teachers: 0,
    lessons: 0,
    materials: 0,
    sessions: 0,
    assignments: 0,
    submissions: 0,
  };
  if (deleting) {
    const [enrollRes, teacherRes, lessonRowsRes, sessionRes, assignmentRowsRes] =
      await Promise.all([
        supabase.from("enrollments").select("id", { count: "exact", head: true }).eq("class_id", deleting.id),
        supabase.from("class_teachers").select("class_id", { count: "exact", head: true }).eq("class_id", deleting.id),
        supabase.from("lessons").select("id").eq("class_id", deleting.id),
        supabase.from("live_sessions").select("id", { count: "exact", head: true }).eq("class_id", deleting.id),
        supabase.from("assignments").select("id").eq("class_id", deleting.id),
      ]);
    wipe.learners = enrollRes.count ?? 0;
    wipe.teachers = teacherRes.count ?? 0;
    wipe.sessions = sessionRes.count ?? 0;
    const lessonIds = (lessonRowsRes.data ?? []).map((l) => l.id as string);
    wipe.lessons = lessonIds.length;
    if (lessonIds.length > 0) {
      const { count } = await supabase
        .from("materials")
        .select("id", { count: "exact", head: true })
        .in("lesson_id", lessonIds);
      wipe.materials = count ?? 0;
    }
    const assignmentIds = (assignmentRowsRes.data ?? []).map(
      (a) => a.id as string
    );
    wipe.assignments = assignmentIds.length;
    if (assignmentIds.length > 0) {
      const { count } = await supabase
        .from("submissions")
        .select("id", { count: "exact", head: true })
        .in("assignment_id", assignmentIds);
      wipe.submissions = count ?? 0;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Classes &amp; sessions</h1>
        <p className="mt-1 text-sm text-ink/70">
          A class is a group of learners studying one course in a session.
          Tap Manage class to add the Meet link, schedule live sessions,
          upload lessons and materials, set and grade assignments, assign
          teachers and enrol learners.
        </p>
      </div>

      <FormNotice notice={notice} error={error} />

      {deleting ? (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="space-y-3 pt-6">
            <p className="font-semibold text-red-900">
              Delete class “{deleting.name}” permanently?
            </p>
            <p className="text-sm text-red-800">
              Deleting a class wipes <strong>everything inside it</strong>, permanently
              and with no undo:
            </p>
            <ul className="list-inside list-disc text-sm text-red-800">
              <li>{wipe.learners} enrolled learner{wipe.learners === 1 ? "" : "s"} (their enrolment records and progress)</li>
              <li>{wipe.teachers} teacher assignment{wipe.teachers === 1 ? "" : "s"}</li>
              <li>{wipe.lessons} lesson{wipe.lessons === 1 ? "" : "s"} with {wipe.materials} material{wipe.materials === 1 ? "" : "s"} (files and links)</li>
              <li>{wipe.sessions} scheduled live session{wipe.sessions === 1 ? "" : "s"}</li>
              <li>{wipe.assignments} assignment{wipe.assignments === 1 ? "" : "s"} with {wipe.submissions} submission{wipe.submissions === 1 ? "" : "s"} and their grades</li>
            </ul>
            <p className="text-sm text-red-800">
              The course itself stays. If you only want to hide this class for now,
              cancel and use Archive instead.
            </p>
            <div className="flex gap-2">
              <form action={deleteClassAction}>
                <input type="hidden" name="id" value={deleting.id} />
                <Button type="submit" size="sm" variant="danger">
                  Yes, delete everything permanently
                </Button>
              </form>
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/classes">Cancel</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {classes.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink/70">
            No classes yet. Create a course first, then add a class for it above.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {classes.map((row) => (
            <Card key={row.id} className={row.is_archived ? "opacity-60" : undefined}>
              <CardContent className="flex flex-col gap-3 pt-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900">{row.name}</p>
                  <p className="text-xs text-ink/60">
                    {row.courses?.title ?? "Course removed"}
                    {row.academic_sessions?.name ? ` · ${row.academic_sessions.name}` : " · No session"}
                    {row.capacity != null ? ` · Capacity ${row.capacity}` : ""}
                    {row.is_archived ? " · Archived" : ""}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button asChild size="sm" variant="gold">
                    <Link href={`/admin/classes/${row.id}`}>Manage class</Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/admin/classes?edit=${row.id}`}>Edit</Link>
                  </Button>
                  <form action={toggleClassArchivedAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="archived" value={String(row.is_archived)} />
                    <Button type="submit" size="sm" variant={row.is_archived ? "gold" : "outline"}>
                      {row.is_archived ? "Restore" : "Archive"}
                    </Button>
                  </form>
                  <Button asChild size="sm" variant="danger">
                    <Link href={`/admin/classes?delete=${row.id}`}>Delete</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{editing ? `Edit “${editing.name}”` : "Add a class"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={saveClassAction} className="space-y-4">
            {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="className">Class name</Label>
                <Input
                  id="className"
                  name="name"
                  required
                  defaultValue={editing?.name ?? ""}
                  placeholder="e.g. Primary 4 — Group A"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="courseId">Course</Label>
                <select id="courseId" name="courseId" required defaultValue={editing?.course_id ?? ""} className={selectClass}>
                  <option value="" disabled>
                    Choose a course…
                  </option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="sessionId">Session</Label>
                <select id="sessionId" name="sessionId" defaultValue={editing?.academic_session_id ?? ""} className={selectClass}>
                  <option value="">No session</option>
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {s.is_current ? " (current)" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="capacity">Capacity (optional)</Label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  min={1}
                  defaultValue={editing?.capacity ?? ""}
                  placeholder="Leave blank for no limit"
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="gold">
                {editing ? "Save changes" : "Create class"}
              </Button>
              {editing ? (
                <Button asChild variant="outline">
                  <Link href="/admin/classes">Cancel</Link>
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Academic sessions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {sessions.length === 0 ? (
            <p className="text-sm text-ink/70">
              No sessions yet — create one below, for example “2026 Term 1”.
            </p>
          ) : (
            <ul className="divide-y divide-navy-50">
              {sessions.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center gap-2 py-2.5">
                  <span className="font-medium text-navy-900">{s.name}</span>
                  {s.is_current ? (
                    <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700">
                      Current
                    </span>
                  ) : null}
                  <span className="text-xs text-ink/60">
                    {s.starts_on ? `${formatDate(s.starts_on)} – ${formatDate(s.ends_on)}` : "No dates set"}
                  </span>
                  <span className="ml-auto flex gap-2">
                    {!s.is_current ? (
                      <form action={setCurrentSessionAction}>
                        <input type="hidden" name="id" value={s.id} />
                        <Button type="submit" size="sm" variant="outline">
                          Make current
                        </Button>
                      </form>
                    ) : null}
                    <form action={deleteSessionAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <Button type="submit" size="sm" variant="danger">
                        Delete
                      </Button>
                    </form>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <form action={saveSessionAction} className="grid gap-3 border-t border-navy-50 pt-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
            <div>
              <Label htmlFor="sessionName">New session name</Label>
              <Input id="sessionName" name="name" required placeholder="e.g. 2026 Term 1" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="startsOn">Starts</Label>
              <Input id="startsOn" name="startsOn" type="date" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="endsOn">Ends</Label>
              <Input id="endsOn" name="endsOn" type="date" className="mt-1" />
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-ink">
                <input type="checkbox" name="isCurrent" className="h-4 w-4 rounded border-navy-200 accent-navy-900" />
                Current
              </label>
              <Button type="submit" variant="gold" size="sm">
                Add session
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

    </div>
  );
}
