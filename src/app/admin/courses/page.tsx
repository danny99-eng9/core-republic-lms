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
  searchParams: Promise<{ edit?: string; notice?: string; error?: string }>;
}) {
  const { edit, notice, error } = await searchParams;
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
                    <Button type="submit" size="sm" variant={row.is_archived ? "gold" : "danger"}>
                      {row.is_archived ? "Restore" : "Archive"}
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
