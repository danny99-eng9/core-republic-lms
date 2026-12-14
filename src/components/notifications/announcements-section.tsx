import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { formatSessionTime } from "@/features/learning/queries";
import {
  postAnnouncementAction,
  deleteAnnouncementAction,
} from "@/features/notifications/actions";
import type { AnnouncementView } from "@/features/notifications/queries";

/**
 * Class announcements manager — post to this class and manage past posts.
 * Shared by the admin Manage class page and the teacher class page.
 * Posting notifies every enrolled learner.
 */
export function ClassAnnouncementsSection({
  classId,
  back,
  announcements,
}: {
  classId: string;
  back: string;
  announcements: AnnouncementView[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Announcements</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <form action={postAnnouncementAction} className="space-y-3">
          <input type="hidden" name="audience" value="class" />
          <input type="hidden" name="classId" value={classId} />
          <input type="hidden" name="back" value={back} />
          <div>
            <Label htmlFor={`announcement-title-${classId}`}>Title</Label>
            <Input
              id={`announcement-title-${classId}`}
              name="title"
              required
              placeholder="e.g. Tomorrow's class moves to 4pm"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor={`announcement-body-${classId}`}>Message</Label>
            <Textarea
              id={`announcement-body-${classId}`}
              name="body"
              rows={3}
              required
              placeholder="Write the announcement for this class…"
              className="mt-1"
            />
          </div>
          <Button type="submit" size="sm" variant="gold">
            Post to class
          </Button>
          <p className="text-xs text-ink/60">
            Every enrolled learner gets a notification.
          </p>
        </form>

        {announcements.length === 0 ? (
          <p className="border-t border-navy-50 pt-4 text-sm text-ink/70">
            No announcements for this class yet.
          </p>
        ) : (
          <ul className="divide-y divide-navy-50 border-t border-navy-50">
            {announcements.map((a) => (
              <li key={a.id} className="py-3">
                <div className="flex flex-wrap items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-navy-900">{a.title}</p>
                    <p className="mt-0.5 whitespace-pre-wrap text-sm text-ink/80">
                      {a.body}
                    </p>
                    <p className="mt-1 text-xs text-ink/60">
                      {a.author_name} · {formatSessionTime(a.created_at)}
                    </p>
                  </div>
                  <form action={deleteAnnouncementAction}>
                    <input type="hidden" name="announcementId" value={a.id} />
                    <input type="hidden" name="back" value={back} />
                    <Button type="submit" size="sm" variant="danger">
                      Delete
                    </Button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/** Read-only announcements list for the learner's class page. */
export function StudentAnnouncementsList({
  announcements,
}: {
  announcements: AnnouncementView[];
}) {
  if (announcements.length === 0) return null;
  return (
    <>
      <h2 className="pt-2 text-lg font-bold text-navy-900">Announcements</h2>
      {announcements.map((a) => (
        <Card key={a.id} className="border-gold-200">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{a.title}</CardTitle>
              {a.audience === "platform" ? (
                <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700">
                  CORE REPUBLIC
                </span>
              ) : null}
            </div>
            <p className="text-xs text-ink/60">
              {a.author_name} · {formatSessionTime(a.created_at)}
            </p>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-ink/85">{a.body}</p>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
