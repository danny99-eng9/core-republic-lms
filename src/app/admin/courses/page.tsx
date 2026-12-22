import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { FormNotice } from "@/components/ui/form-notice";
import { createClient } from "@/lib/supabase/server";
import {
  saveCourseAction,
  toggleCourseArchivedAction,
  deleteCourseAction,
} from "@/features/admin/learning-actions";

export const metadata: Metadata = { title: "Courses" };
export const instant = false;

const selectClass =
  "mt-1 flex h-11 w-full rounded-lg border border-navy-100 bg-white px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500";

interface CourseRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  level: string | null;
  program_id: string | null;
  is_public: boolean;
  is_archived: boolean;
  programs: { name: string } | null;
}

interface ProgrammeOption {
  id: string;
  name: string;
}

export default async function AdminCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; notice?: string; error?: string; delete?: string }>;
}) {
  const { edit, notice, error, delete: deleteId } = await searchParams;
  const supabase = await createClient();
  const [coursesRes, programmesRes] = await Promise.all([
    supabase
      .from("courses")
      .select("id, title, slug, description, level, program_id, is_public, is_archived, programs(name)")
      .order("created_at", { ascending: false }),
    supabase.from("programs").select("id, name").eq("is_archived", false).order("name"),
  ]);
  const rows = (coursesRes.data ?? []) as unknown as CourseRow[];
  const programmes = (programmesRes.data ?? []) as ProgrammeOption[];
  const editing = edit ? rows.find((r) => r.id === edit) : undefined;
  const deleting = deleteId ? rows.find((r) => r.id === deleteId) : undefined;

  // Full wipe counts for the delete confirmation — deleting a course
  // cascades to everything underneath it.
  const wipe = {
    classes: 0,
    learners: 0,
    lessons: 0,
    materials: 0,
    sessions: 0,
    assignments: 0,
    submissions: 0,
  };
  if (deleting) {
    const { data: classRows } = await supabase
      .from("classes")
      .select("id")
      .eq("course_id", deleting.id);
    const classIds = (classRows ?? []).map((c) => c.id as string);
    wipe.classes = classIds.length;
    if (classIds.length > 0) {
      const [enrollRes, lessonRowsRes, sessionRes, assignmentRowsRes] =
        await Promise.all([
          supabase.from("enrollments").select("id", { count: "exact", head: true }).in("class_id", classIds),
          supabase.from("lessons").select("id").in("class_id", classIds),
          supabase.from("live_sessions").select("id", { count: "exact", head: true }).in("class_id", classIds),
          supabase.from("assignments").select("id").in("class_id", classIds),
        ]);
      wipe.learners = enrollRes.count ?? 0;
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
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Courses</h1>
        <p className="mt-1 text-sm text-ink/70">
          Courses are what learners study. A public, non-archived course
          appears in the website course catalogue automatically.
        </p>
      </div>

      <FormNotice notice={notice} error={error} />

      {deleting ? (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="space-y-3 pt-6">
            <p className="font-semibold text-red-900">
              Delete “{deleting.title}” permanently?
            </p>
            <p className="text-sm text-red-800">
              Unlike a programme, deleting a course wipes <strong>everything under it</strong>,
              permanently and with no undo:
            </p>
            <ul className="list-inside list-disc text-sm text-red-800">
              <li>{wipe.classes} class{wipe.classes === 1 ? "" : "es"}</li>
              <li>{wipe.learners} enrolled learner{wipe.learners === 1 ? "" : "s"} (their enrolment records and progress)</li>
              <li>{wipe.lessons} lesson{wipe.lessons === 1 ? "" : "s"} with {wipe.materials} material{wipe.materials === 1 ? "" : "s"} (files and links)</li>
              <li>{wipe.sessions} scheduled live session{wipe.sessions === 1 ? "" : "s"}</li>
              <li>{wipe.assignments} assignment{wipe.assignments === 1 ? "" : "s"} with {wipe.submissions} submission{wipe.submissions === 1 ? "" : "s"} and their grades</li>
              <li>All teacher assignments for those classes</li>
            </ul>
            <p className="text-sm text-red-800">
              If you only want to hide this course for now, cancel and use Archive instead.
            </p>
            <div className="flex gap-2">
              <form action={deleteCourseAction}>
                <input type="hidden" name="id" value={deleting.id} />
                <Button type="submit" size="sm" variant="danger">
                  Yes, delete everything permanently
                </Button>
              </form>
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/courses">Cancel</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{editing ? `Edit “${editing.title}”` : "Add a course"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={saveCourseAction} className="space-y-4">
            {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
            <div>
              <Label htmlFor="title">Course title</Label>
              <Input
                id="title"
                name="title"
                required
                defaultValue={editing?.title ?? ""}
                placeholder="e.g. Mathematics — Primary 4"
                className="mt-1"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="programId">Programme</Label>
                <select
                  id="programId"
                  name="programId"
                  defaultValue={editing?.program_id ?? ""}
                  className={selectClass}
                >
                  <option value="">No programme</option>
                  {programmes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="level">Level (optional)</Label>
                <Input
                  id="level"
                  name="level"
                  defaultValue={editing?.level ?? ""}
                  placeholder="e.g. Beginner, Primary, JSS…"
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={editing?.description ?? ""}
                className="mt-1"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                name="isPublic"
                defaultChecked={editing ? editing.is_public : true}
                className="h-4 w-4 rounded border-navy-200 accent-navy-900"
              />
              Show in the public course catalogue
            </label>
            <div className="flex gap-2">
              <Button type="submit" variant="gold">
                {editing ? "Save changes" : "Create course"}
              </Button>
              {editing ? (
                <Button asChild variant="outline">
                  <Link href="/admin/courses">Cancel</Link>
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink/70">
            No courses yet. Create the first one above — it will appear in the
            public catalogue right away.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <Card key={row.id} className={row.is_archived ? "opacity-60" : undefined}>
              <CardContent className="flex flex-col gap-3 pt-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900">{row.title}</p>
                  <p className="text-xs text-ink/60">
                    {row.programs?.name ?? "No programme"}
                    {row.level ? ` · ${row.level}` : ""}
                    {" · "}
                    {row.is_public ? "Public" : "Hidden"}
                    {row.is_archived ? " · Archived" : ""}
                  </p>
                  {row.description ? (
                    <p className="mt-1 line-clamp-2 text-sm text-ink/70">{row.description}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/admin/courses?edit=${row.id}`}>Edit</Link>
                  </Button>
                  <form action={toggleCourseArchivedAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="archived" value={String(row.is_archived)} />
                    <Button type="submit" size="sm" variant={row.is_archived ? "gold" : "outline"}>
                      {row.is_archived ? "Restore" : "Archive"}
                    </Button>
                  </form>
                  <Button asChild size="sm" variant="danger">
                    <Link href={`/admin/courses?delete=${row.id}`}>Delete</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
