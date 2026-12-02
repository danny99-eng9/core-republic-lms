import type { Metadata } from "next";
import { Section } from "@/components/layout/page-hero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Log In" };
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <Section muted>
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <p className="text-sm text-ink/70">
              Log in to your CORE REPUBLIC learning account.
            </p>
          </CardHeader>
          <CardContent>
            <LoginForm initialError={error} />
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
