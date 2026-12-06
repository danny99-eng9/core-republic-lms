import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { FormNotice } from "@/components/ui/form-notice";
import { createClient } from "@/lib/supabase/server";
import {
  saveProgrammeAction,
  toggleProgrammeArchivedAction,
  deleteProgrammeAction,
} from "@/features/admin/learning-actions";

export const metadata: Metadata = { title: "Programmes" };
export const instant = false;

interface ProgrammeRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string | null;
  is_public: boolean;
  is_archived: boolean;
  created_at: string;
}

export default async function AdminProgrammesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; notice?: string; error?: string; delete?: string }>;
}) {
  const { edit, notice, error, delete: deleteId } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("programs")
    .select("id, name, slug, description, category, is_public, is_archived, created_at")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as ProgrammeRow[];
  const editing = edit ? rows.find((r) => r.id === edit) : undefined;
  const deleting = deleteId ? rows.find((r) => r.id === deleteId) : undefined;

  // How many courses sit under each programme (shown in the delete warning).
  const { data: courseLinks } = await supabase.from("courses").select("program_id");
  const courseCountByProgramme = new Map<string, number>();
  (courseLinks ?? []).forEach((c) => {
    if (c.program_id)
      courseCountByProgramme.set(c.program_id, (courseCountByProgramme.get(c.program_id) ?? 0) + 1);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Programmes</h1>
        <p className="mt-1 text-sm text-ink/70">
          Programmes group your courses — for example Academic Learning or
          Technology Skills. Public programmes appear on the website.
        </p>
      </div>

      <FormNotice notice={notice} error={error} />

      {deleting ? (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="space-y-3 pt-6">
            <p className="font-semibold text-red-900">
              Delete “{deleting.name}” permanently?
            </p>
            <p className="text-sm text-red-800">
              This cannot be undone.{" "}
              {(courseCountByProgramme.get(deleting.id) ?? 0) > 0
                ? `Its ${courseCountByProgramme.get(deleting.id)} course${
                    courseCountByProgramme.get(deleting.id) === 1 ? "" : "s"
                  } will not be deleted — they will simply have no programme and stay in the catalogue.`
                : "It has no courses under it."}{" "}
              If you only want to hide it for now, cancel and use Archive instead.
            </p>
            <div className="flex gap-2">
              <form action={deleteProgrammeAction}>
                <input type="hidden" name="id" value={deleting.id} />
                <Button type="submit" size="sm" variant="danger">
                  Yes, delete permanently
                </Button>
              </form>
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/programmes">Cancel</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{editing ? `Edit “${editing.name}”` : "Add a programme"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={saveProgrammeAction} className="space-y-4">
            {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
            <div>
              <Label htmlFor="name">Programme name</Label>
              <Input
                id="name"
                name="name"
                required
                defaultValue={editing?.name ?? ""}
                placeholder="e.g. Academic Learning"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="category">Category (optional)</Label>
              <Input
                id="category"
                name="category"
                defaultValue={editing?.category ?? ""}
                placeholder="e.g. School-age learners"
                className="mt-1"
              />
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
              Show on the public website
            </label>
            <div className="flex gap-2">
              <Button type="submit" variant="gold">
                {editing ? "Save changes" : "Create programme"}
              </Button>
              {editing ? (
                <Button asChild variant="outline">
                  <Link href="/admin/programmes">Cancel</Link>
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink/70">
            No programmes yet. Create the first one above.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <Card key={row.id} className={row.is_archived ? "opacity-60" : undefined}>
              <CardContent className="flex flex-col gap-3 pt-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900">{row.name}</p>
                  <p className="text-xs text-ink/60">
                    /{row.slug}
                    {row.category ? ` · ${row.category}` : ""}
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
                    <Link href={`/admin/programmes?edit=${row.id}`}>Edit</Link>
                  </Button>
                  <form action={toggleProgrammeArchivedAction}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="archived" value={String(row.is_archived)} />
                    <Button type="submit" size="sm" variant={row.is_archived ? "gold" : "outline"}>
                      {row.is_archived ? "Restore" : "Archive"}
                    </Button>
                  </form>
                  <Button asChild size="sm" variant="danger">
                    <Link href={`/admin/programmes?delete=${row.id}`}>Delete</Link>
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
