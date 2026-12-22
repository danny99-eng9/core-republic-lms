import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/layout/page-hero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ForgotPasswordForm } from "@/features/auth/password-forms";

export const metadata: Metadata = { title: "Forgot Password" };

export default function ForgotPasswordPage() {
  return (
    <Section muted>
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Reset your password</CardTitle>
            <p className="text-sm text-ink/70">
              Enter your account email and we will send you a secure reset
              link.
            </p>
          </CardHeader>
          <CardContent>
            <ForgotPasswordForm />
            <p className="mt-5 text-center text-sm text-ink/70">
              Remembered your password?{" "}
              <Link href="/login" className="font-medium text-navy-800 underline">
                Log in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
