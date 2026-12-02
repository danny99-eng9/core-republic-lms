import { requireRole } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("teacher");
  return (
    <DashboardShell
      area="Teacher Dashboard"
      nav={[{ href: "/teacher", label: "Overview" }]}
      userName={ctx.fullName}
      userEmail={ctx.email}
    >
      {children}
    </DashboardShell>
  );
}
