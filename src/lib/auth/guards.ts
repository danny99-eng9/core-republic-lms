import { redirect } from "next/navigation";
import {
  getUserContext,
  hasRole,
  type AppRole,
  type UserContext,
} from "@/lib/auth/session";

/** For pages/layouts that need a signed-in user. Redirects to login otherwise. */
export async function requireUser(): Promise<UserContext> {
  const ctx = await getUserContext();
  if (!ctx) redirect("/login");
  return ctx;
}

/** Signed-in AND administrator-approved. Unapproved users see their status page. */
export async function requireApproved(): Promise<UserContext> {
  const ctx = await requireUser();
  if (!ctx.isApproved) redirect("/pending-approval");
  return ctx;
}

/** Approved user holding a specific role (admins may enter every area). */
export async function requireRole(role: AppRole): Promise<UserContext> {
  const ctx = await requireApproved();
  if (!hasRole(ctx, role) && !hasRole(ctx, "admin")) redirect("/pending-approval");
  return ctx;
}
