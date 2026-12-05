import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormNotice } from "@/components/ui/form-notice";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";
import { setUserRoleAction } from "@/features/admin/learning-actions";

export const metadata: Metadata = { title: "Users & Roles" };
export const instant = false;

interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  learning_category: string | null;
  created_at: string;
}

function RoleButton({
  userId,
  role,
  grant,
  label,
  variant,
}: {
  userId: string;
  role: "teacher" | "admin";
  grant: boolean;
  label: string;
  variant: "gold" | "outline" | "danger";
}) {
  return (
    <form action={setUserRoleAction}>
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="role" value={role} />
      <input type="hidden" name="grant" value={String(grant)} />
      <Button type="submit" size="sm" variant={variant}>
        {label}
      </Button>
    </form>
  );
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { notice, error } = await searchParams;
  const ctx = await requireRole("admin");
  const supabase = await createClient();

  const [profilesRes, rolesRes, approvalsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, learning_category, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("user_roles").select("user_id, role"),
    supabase
      .from("approval_requests")
      .select("user_id, status, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const profiles = (profilesRes.data ?? []) as ProfileRow[];
  const rolesByUser = new Map<string, Set<string>>();
  (rolesRes.data ?? []).forEach((r) => {
    if (!rolesByUser.has(r.user_id)) rolesByUser.set(r.user_id, new Set());
    rolesByUser.get(r.user_id)!.add(r.role);
  });
  const approvalByUser = new Map<string, string>();
  (approvalsRes.data ?? []).forEach((a) => {
    if (!approvalByUser.has(a.user_id)) approvalByUser.set(a.user_id, a.status);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Users &amp; roles</h1>
        <p className="mt-1 text-sm text-ink/70">
          Everyone who registers starts as a learner. To make someone a
          teacher, find them here and grant the teacher role — they can then
          be assigned to classes. Teacher accounts are never created from the
          public registration form.
        </p>
      </div>

      <FormNotice notice={notice} error={error} />

      {profiles.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink/70">
            No registered users yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {profiles.map((p) => {
            const roles = rolesByUser.get(p.id) ?? new Set<string>();
            const approval = approvalByUser.get(p.id) ?? "pending";
            const isSelf = p.id === ctx.userId;
            return (
              <Card key={p.id}>
                <CardContent className="flex flex-col gap-3 pt-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-navy-900">
                      {p.full_name || "Unnamed user"}
                      {isSelf ? <span className="text-ink/50"> (you)</span> : null}
                    </p>
                    <p className="text-sm text-ink/70">
                      {p.email}
                      {p.phone ? ` · ${p.phone}` : ""}
                    </p>
                    <p className="mt-1.5 flex flex-wrap gap-1.5">
                      {["learner", "teacher", "admin"].map((role) =>
                        roles.has(role) ? (
                          <span
                            key={role}
                            className="rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-semibold text-white capitalize"
                          >
                            {role}
                          </span>
                        ) : null
                      )}
                      <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/70 capitalize">
                        {approval}
                      </span>
                      {p.learning_category ? (
                        <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs text-ink/70">
                          {p.learning_category}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {roles.has("teacher") ? (
                      <RoleButton userId={p.id} role="teacher" grant={false} label="Remove teacher" variant="danger" />
                    ) : (
                      <RoleButton userId={p.id} role="teacher" grant label="Make teacher" variant="gold" />
                    )}
                    {roles.has("admin") ? (
                      isSelf ? null : (
                        <RoleButton userId={p.id} role="admin" grant={false} label="Remove admin" variant="danger" />
                      )
                    ) : (
                      <RoleButton userId={p.id} role="admin" grant label="Make admin" variant="outline" />
                    )}
                    <Button asChild size="sm" variant="outline">
                      <Link href="/admin/approvals">Approvals</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
