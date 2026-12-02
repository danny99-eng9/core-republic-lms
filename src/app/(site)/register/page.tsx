import type { Metadata } from "next";
import { Section } from "@/components/layout/page-hero";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = { title: "Create Your Account" };

export default function RegisterPage() {
  return (
    <Section muted>
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Create your account</CardTitle>
            <p className="text-sm text-ink/70">
              Register as a learner. After you verify your email, the CORE
              REPUBLIC team reviews and approves your account — then your
              dashboard opens.
            </p>
          </CardHeader>
          <CardContent>
            <RegisterForm />
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
