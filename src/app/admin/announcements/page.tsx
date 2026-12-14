import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { FormNotice } from "@/components/ui/form-notice";
import { createClient } from "@/lib/supabase/server";
import { formatSessionTime } from "@/features/learning/queries";
import { getAllAnnouncements } from "@/features/notifications/queries";
import {
  postAnnouncementAction,
  deleteAnnouncementAction,
} from "@/features/notifications/actions";

export const metadata: Metadata = { title: "Announcements" };
export const instant = false;

const selectClass =
  "mt-1 flex h-11 w-full rounded-lg border border-navy-100 bg-white px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500";

export default async function AdminAnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { notice, error } = await searchParams;
  const supabase = await createClient();

  const [announcements, classesRes] = await Promise.all([
    getAllAnnouncements(supabase),
    supabase
      .from("classes")
      .select("id, name, courses(title)")
      .eq("is_archived", false)
      .order("name"),
  ]);
  const classes = (classesRes.data ?? []) as unknown as {
    id: string;
    name: string;
    courses: { title: string } | null;
  }[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Announcements</h1>
        <p className="mt-1 text-sm text-ink/70">
          Post to everyone on the platform, or to one class. Recipients get a
          notification straight away.
        </p>
      </div>

      <FormNotice notice={notice} error={error} />

      <Card>
        <CardHeader>
          <CardTitle>New announcement</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={postAnnouncementAction} className="space-y-4">
            <input type="hidden" name="back" value="/admin/announcements" />
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="audience"
                  value="platform"
                  defaultChecked
                  className="h-4 w-4 accent-navy-900"
                />
                Everyone on the platform
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="audience"
                  value="class"
                  className="h-4 w-4 accent-navy-900"
                />
                One class only
              </label>
            </div>
            <div>
              <Label htmlFor="announcementClass">
                Class (only for “One class only”)
              </Label>
              <select id="announcementClass" name="classId" className={selectClass}>
                <option value="">Select a class…</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.courses?.title ? ` — ${c.courses.title}` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="announcementTitle">Title</Label>
              <Input
                id="announcementTitle"
                name="title"
                required
                placeholder="e.g. New term begins Monday"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="announcementBody">Message</Label>
              <Textarea
                id="announcementBody"
                name="body"
                rows={4}
                required
                placeholder="Write the announcement…"
                className="mt-1"
              />
            </div>
            <Button type="submit" size="sm" variant="gold">
              Post announcement
            </Button>
          </form>
        </CardContent>
      </Card>

      {announcements.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink/70">
            No announcements yet.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Posted announcements</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-navy-50">
              {announcements.map((a) => (
                <li key={a.id} className="py-3">
                  <div className="flex flex-wrap items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-navy-900">
                        {a.title}{" "}
                        <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/70">
                          {a.audience === "platform"
                            ? "Everyone"
                            : (a.class_name ?? "Class")}
                        </span>
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap text-sm text-ink/80">
                        {a.body}
                      </p>
                      <p className="mt-1 text-xs text-ink/60">
                        {a.author_name} · {formatSessionTime(a.created_at)}
                      </p>
                    </div>
                    <form action={deleteAnnouncementAction}>
                      <input type="hidden" name="announcementId" value={a.id} />
                      <input
                        type="hidden"
                        name="back"
                        value="/admin/announcements"
                      />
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
    </div>
  );
}
