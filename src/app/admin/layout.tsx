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
      ]}
      userName={ctx.fullName}
      userEmail={ctx.email}
    >
      {children}
    </DashboardShell>
  );
}
