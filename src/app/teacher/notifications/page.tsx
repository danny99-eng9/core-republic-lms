import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireApproved } from "@/lib/auth/guards";
import { getNotifications } from "@/features/notifications/queries";
import { NotificationsView } from "@/components/notifications/notifications-view";

export const metadata: Metadata = { title: "Notifications" };
export const instant = false;

export default async function NotificationsPage() {
  const ctx = await requireApproved();
  const supabase = await createClient();
  const notifications = await getNotifications(supabase, ctx.userId);
  return (
    <NotificationsView
      pagePath="/teacher/notifications"
      notifications={notifications}
    />
  );
}
