import { requireRole } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { createClient } from "@/lib/supabase/server";
import { getUnreadCount } from "@/features/notifications/queries";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("admin");
  const supabase = await createClient();
  const unreadCount = await getUnreadCount(supabase, ctx.userId);
  return (
    <DashboardShell
      area="Administrator"
      nav={[
        { href: "/admin", label: "Overview" },
        { href: "/admin/approvals", label: "Registration approvals" },
        { href: "/admin/users", label: "Users & roles" },
        { href: "/admin/programmes", label: "Programmes" },
        { href: "/admin/courses", label: "Courses" },
        { href: "/admin/classes", label: "Classes & sessions" },
        { href: "/admin/announcements", label: "Announcements" },
        { href: "/admin/reports", label: "Reports" },
      ]}
      userName={ctx.fullName}
      userEmail={ctx.email}
      notificationsHref="/admin/notifications"
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
