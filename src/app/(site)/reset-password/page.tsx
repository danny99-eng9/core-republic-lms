import type { Metadata } from "next";
import { Section } from "@/components/layout/page-hero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResetPasswordForm } from "@/features/auth/password-forms";
import { requireUser } from "@/lib/auth/guards";

export const metadata: Metadata = { title: "Set a New Password" };
export const instant = false;

export default async function ResetPasswordPage() {
  // The recovery link signs the user in via /auth/callback first;
  // without a session there is nothing to reset.
  await requireUser();
  return (
    <Section muted>
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Set a new password</CardTitle>
            <p className="text-sm text-ink/70">
              Choose a new password for your account.
            </p>
          </CardHeader>
          <CardContent>
            <ResetPasswordForm />
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
