import { requireRole } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { createClient } from "@/lib/supabase/server";
import { getUnreadCount } from "@/features/notifications/queries";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("teacher");
  const supabase = await createClient();
  const unreadCount = await getUnreadCount(supabase, ctx.userId);
  return (
    <DashboardShell
      area="Teacher Dashboard"
      nav={[
        { href: "/teacher", label: "Overview" },
        { href: "/teacher/classes", label: "My classes" },
      ]}
      userName={ctx.fullName}
      userEmail={ctx.email}
      notificationsHref="/teacher/notifications"
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
