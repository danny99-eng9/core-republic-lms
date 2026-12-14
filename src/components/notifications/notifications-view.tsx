import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatSessionTime } from "@/features/learning/queries";
import {
  markAllNotificationsReadAction,
  openNotificationAction,
} from "@/features/notifications/actions";
import type { NotificationView } from "@/features/notifications/queries";

/** Shared notifications list for the three dashboards. */
export function NotificationsView({
  pagePath,
  notifications,
}: {
  pagePath: string;
  notifications: NotificationView[];
}) {
  const unread = notifications.filter((n) => !n.read_at).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-navy-900">Notifications</h1>
          <p className="mt-1 text-sm text-ink/70">
            {unread > 0
              ? `You have ${unread} unread notification${unread === 1 ? "" : "s"}.`
              : "You are all caught up."}
          </p>
        </div>
        {unread > 0 ? (
          <form action={markAllNotificationsReadAction}>
            <input type="hidden" name="back" value={pagePath} />
            <Button type="submit" size="sm" variant="outline">
              Mark all as read
            </Button>
          </form>
        ) : null}
      </div>

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink/70">
            Nothing here yet. New assignments, grades, announcements and
            account updates will appear here.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-2">
            <ul className="divide-y divide-navy-50">
              {notifications.map((n) => (
                <li key={n.id}>
                  <form action={openNotificationAction}>
                    <input type="hidden" name="notificationId" value={n.id} />
                    <input type="hidden" name="back" value={pagePath} />
                    <button
                      type="submit"
                      className="flex w-full items-start gap-3 py-3 text-left"
                    >
                      <span
                        aria-hidden
                        className={
                          n.read_at
                            ? "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-navy-100"
                            : "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-gold-500"
                        }
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={
                            n.read_at
                              ? "block text-sm font-medium text-ink/70"
                              : "block text-sm font-semibold text-navy-900"
                          }
                        >
                          {n.title}
                        </span>
                        {n.body ? (
                          <span className="mt-0.5 block text-sm text-ink/70">
                            {n.body}
                          </span>
                        ) : null}
                        <span className="mt-0.5 block text-xs text-ink/50">
                          {formatSessionTime(n.created_at)}
                        </span>
                      </span>
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
