import { createClient } from "@/lib/supabase/server";

export type AppRole = "learner" | "teacher" | "admin";
export type ApprovalStatus = "pending" | "approved" | "rejected" | "suspended";

export interface UserContext {
  userId: string;
  email: string;
  fullName: string;
  roles: AppRole[];
  approvalStatus: ApprovalStatus | null;
  isApproved: boolean;
}

/**
 * Reads the signed-in user's profile, roles and approval state from the
 * database on the server. Returns null when there is no session.
 * Role/approval data always comes from the database — never from the client.
 */
export async function getUserContext(): Promise<UserContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: roles }, { data: approval }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .single(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
      supabase
        .from("approval_requests")
        .select("status")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const approvalStatus = (approval?.status ?? null) as ApprovalStatus | null;

  return {
    userId: user.id,
    email: profile?.email ?? user.email ?? "",
    fullName: profile?.full_name ?? "",
    roles: (roles ?? []).map((r) => r.role as AppRole),
    approvalStatus,
    isApproved: approvalStatus === "approved",
  };
}

export function hasRole(ctx: UserContext, role: AppRole): boolean {
  return ctx.roles.includes(role);
}

/** Where a signed-in user should land, based on roles and approval. */
export function homePathFor(ctx: UserContext): string {
  if (!ctx.isApproved) return "/pending-approval";
  if (ctx.roles.includes("admin")) return "/admin";
  if (ctx.roles.includes("teacher")) return "/teacher";
  return "/student";
}
