import { requireRole } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("admin");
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
      ]}
      userName={ctx.fullName}
      userEmail={ctx.email}
    >
      {children}
    </DashboardShell>
  );
}
