import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Section } from "@/components/layout/page-hero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requireUser, } from "@/lib/auth/guards";
import { homePathFor } from "@/lib/auth/session";
import { SignOutButton } from "@/features/auth/sign-out-button";
import { CONTACT_PHONE } from "@/lib/brand";

export const metadata: Metadata = { title: "Account Status" };
export const instant = false;

const STATUS_COPY: Record<string, { title: string; body: string }> = {
  pending: {
    title: "Your account is being reviewed",
    body: "Thank you for registering with CORE REPUBLIC. Our team is reviewing your account. Once it is approved, you will be able to sign in and open your learning dashboard. If you have not verified your email yet, please click the verification link in your inbox first.",
  },
  rejected: {
    title: "Your registration was not approved",
    body: "Unfortunately this registration could not be approved. If you believe this is a mistake, please contact the CORE REPUBLIC team and we will review it with you.",
  },
  suspended: {
    title: "Your account is suspended",
    body: "Access to your learning account is currently suspended. Please contact the CORE REPUBLIC team for help restoring it.",
  },
};

export default async function PendingApprovalPage() {
  const ctx = await requireUser();
  if (ctx.isApproved) redirect(homePathFor(ctx));

  const copy = STATUS_COPY[ctx.approvalStatus ?? "pending"] ?? STATUS_COPY.pending;

  return (
    <Section muted>
      <div className="mx-auto max-w-lg">
        <Card>
          <CardHeader>
            <CardTitle>{copy.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-ink/80">{copy.body}</p>
            <p className="mt-4 text-sm text-ink/70">
              Signed in as <strong>{ctx.email}</strong>
              {ctx.approvalStatus ? (
                <>
                  {" "}· Status: <strong className="capitalize">{ctx.approvalStatus}</strong>
                </>
              ) : null}
            </p>
            <p className="mt-4 text-sm text-ink/70">
              Need help? Call us on{" "}
              <a href={`tel:${CONTACT_PHONE}`} className="font-semibold text-navy-900">
                {CONTACT_PHONE}
              </a>
              .
            </p>
            <div className="mt-6 flex gap-3">
              <Button asChild variant="outline">
                <Link href="/">Back to home</Link>
              </Button>
              <SignOutButton />
            </div>
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
