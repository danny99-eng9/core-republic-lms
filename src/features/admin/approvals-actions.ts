"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";
import type { ApprovalStatus } from "@/lib/auth/session";

const DECISIONS: ApprovalStatus[] = ["approved", "rejected", "suspended", "pending"];

/**
 * Records an administrator's decision on a registration approval request.
 * Authorization is verified on the server AND enforced by RLS
 * (approval_requests updates are admin-only at the database level).
 */
export async function decideApprovalAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");

  const requestId = formData.get("requestId");
  const decision = formData.get("decision");
  if (typeof requestId !== "string" || typeof decision !== "string") return;
  if (!DECISIONS.includes(decision as ApprovalStatus)) return;

  const supabase = await createClient();

  const { data: request, error: fetchError } = await supabase
    .from("approval_requests")
    .select("id, user_id, status")
    .eq("id", requestId)
    .single();
  if (fetchError || !request) return;

  const { error } = await supabase
    .from("approval_requests")
    .update({
      status: decision,
      decided_by: ctx.userId,
      decided_at: new Date().toISOString(),
    })
    .eq("id", requestId);
  if (error) throw new Error(error.message);

  await supabase.from("activity_logs").insert({
    actor_id: ctx.userId,
    action: `approval.${decision}`,
    entity_type: "approval_request",
    entity_id: requestId,
    metadata: { user_id: request.user_id, previous_status: request.status },
  });

  revalidatePath("/admin/approvals");
  revalidatePath("/admin");
}
