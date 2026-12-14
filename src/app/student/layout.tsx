import { requireRole } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { createClient } from "@/lib/supabase/server";
import { getUnreadCount } from "@/features/notifications/queries";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("learner");
  const supabase = await createClient();
  const unreadCount = await getUnreadCount(supabase, ctx.userId);
  return (
    <DashboardShell
      area="Student Dashboard"
      nav={[
        { href: "/student", label: "Overview" },
        { href: "/student/courses", label: "My learning" },
        { href: "/courses", label: "Browse courses" },
      ]}
      userName={ctx.fullName}
      userEmail={ctx.email}
      notificationsHref="/student/notifications"
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
