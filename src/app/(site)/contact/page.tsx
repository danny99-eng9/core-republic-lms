import type { Metadata } from "next";
import Link from "next/link";
import { Phone } from "lucide-react";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CONTACT_PHONE } from "@/lib/brand";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact CORE REPUBLIC"
        intro="We are happy to answer questions about programmes, enrolment and classes."
      />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardContent>
              <Phone className="h-6 w-6 text-gold-600" />
              <h2 className="mt-3 text-lg font-bold text-navy-900">Call us</h2>
              <p className="mt-1 text-sm text-ink/70">
                Speak directly with the CORE REPUBLIC team.
              </p>
              <a
                href={`tel:${CONTACT_PHONE}`}
                className="mt-3 block text-2xl font-bold text-navy-900"
              >
                {CONTACT_PHONE}
              </a>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <h2 className="text-lg font-bold text-navy-900">Enrol online</h2>
              <p className="mt-1 text-sm text-ink/70">
                The fastest way to join a programme is to create your account.
                Our team reviews every registration personally.
              </p>
              <Button asChild variant="gold" className="mt-4">
                <Link href="/register">Create your account</Link>
              </Button>
              <p className="mt-3 text-sm text-ink/60">
                Already registered?{" "}
                <Link href="/login" className="font-medium text-navy-800 underline">
                  Log in here
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        </div>
      </Section>
    </>
  );
}
