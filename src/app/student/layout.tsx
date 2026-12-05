import { requireRole } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireRole("learner");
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
    >
      {children}
    </DashboardShell>
  );
}
