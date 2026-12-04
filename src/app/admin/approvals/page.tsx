import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { decideApprovalAction } from "@/features/admin/approvals-actions";
import type { ApprovalStatus } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Registration Approvals" };
export const instant = false;

interface ApprovalRow {
  id: string;
  status: ApprovalStatus;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
    phone: string | null;
    learning_category: string | null;
    learning_interests: string | null;
  } | null;
}

const FILTERS: { value: string; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" },
  { value: "all", label: "All" },
];

function DecisionButtons({ row }: { row: ApprovalRow }) {
  const buttons: { decision: ApprovalStatus; label: string; variant: "gold" | "outline" | "danger" }[] = [];
  if (row.status !== "approved")
    buttons.push({ decision: "approved", label: "Approve", variant: "gold" });
  if (row.status !== "rejected")
    buttons.push({ decision: "rejected", label: "Reject", variant: "outline" });
  if (row.status === "approved")
    buttons.push({ decision: "suspended", label: "Suspend", variant: "danger" });

  return (
    <div className="flex flex-wrap gap-2">
      {buttons.map((b) => (
        <form key={b.decision} action={decideApprovalAction}>
          <input type="hidden" name="requestId" value={row.id} />
          <input type="hidden" name="decision" value={b.decision} />
          <Button type="submit" size="sm" variant={b.variant}>
            {b.label}
          </Button>
        </form>
      ))}
    </div>
  );
}

export default async function AdminApprovalsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter = FILTERS.some((f) => f.value === status) ? status! : "pending";

  const supabase = await createClient();
  let query = supabase
    .from("approval_requests")
    .select(
      "id, status, created_at, profiles!approval_requests_user_id_fkey(full_name, email, phone, learning_category, learning_interests)"
    )
    .order("created_at", { ascending: false });
  if (filter !== "all") query = query.eq("status", filter);
  const { data } = await query;
  const rows = (data ?? []) as unknown as ApprovalRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">
          Registration approvals
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          New accounts cannot open a dashboard until they are approved here.
          Email verification and approval are separate steps.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <a
            key={f.value}
            href={`/admin/approvals?status=${f.value}`}
            aria-current={filter === f.value ? "page" : undefined}
            className={
              filter === f.value
                ? "rounded-full bg-navy-900 px-4 py-1.5 text-sm font-medium text-white"
                : "rounded-full border border-navy-200 bg-white px-4 py-1.5 text-sm font-medium text-navy-900"
            }
          >
            {f.label}
          </a>
        ))}
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink/70">
            No {filter === "all" ? "" : `${filter} `}registration requests
            found.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => (
            <Card key={row.id}>
              <CardContent className="flex flex-col gap-4 pt-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900">
                    {row.profiles?.full_name || "Unnamed registration"}
                  </p>
                  <p className="text-sm text-ink/70">
                    {row.profiles?.email}
                    {row.profiles?.phone ? ` · ${row.profiles.phone}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-ink/60">
                    {row.profiles?.learning_category ?? "No category given"}
                    {row.profiles?.learning_interests
                      ? ` · Interests: ${row.profiles.learning_interests}`
                      : ""}
                  </p>
                  <p className="mt-1 text-xs text-ink/50">
                    Registered{" "}
                    {new Date(row.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · Status:{" "}
                    <strong className="capitalize">{row.status}</strong>
                  </p>
                </div>
                <DecisionButtons row={row} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
