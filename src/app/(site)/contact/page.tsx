import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CONTACT_CONFIG,
  assessmentWhatsappLink,
} from "@/lib/contact-config";
import { CONTACT_PHONE_INTL, CONTACT_PHONE_TEL } from "@/lib/brand";
import { AssessmentCta } from "@/components/layout/assessment-cta";
import { InquiryForm } from "@/features/contact/inquiry-form";

export const metadata: Metadata = {
  title: "Contact & Book a Free Assessment",
  description:
    "Book a free CORE REPUBLIC assessment & diagnostic test, or contact us about programmes, fees and enrolment. Call or WhatsApp +234 810 434 0258.",
};

export default function ContactPage() {
  const { phone, email, operatingHours, whatsappEnabled } = CONTACT_CONFIG;

  return (
    <>
      <PageHero
        title="Contact CORE REPUBLIC"
        intro="Book a free assessment & diagnostic test — one of our specialities — or ask us about programmes, fees and enrolment. For fees and more details, contact us on +234 810 434 0258."
      />
      <Section>
        <div id="assessment" className="mb-10 scroll-mt-24">
          <AssessmentCta />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardContent>
              <Phone className="h-6 w-6 text-gold-600" aria-hidden />
              <h2 className="mt-3 text-lg font-bold text-navy-900">Call us</h2>
              <p className="mt-1 text-sm text-ink/70">
                Speak directly with the CORE REPUBLIC team.
              </p>
              <a
                href={`tel:${CONTACT_PHONE_TEL}`}
                className="mt-3 block text-2xl font-bold text-navy-900"
              >
                {CONTACT_PHONE_INTL}
              </a>
              <p className="mt-1 text-sm text-ink/60">
                Within Nigeria: {phone}. For fees and more details, call or
                WhatsApp this number.
              </p>
              {operatingHours ? (
                <p className="mt-3 flex items-center gap-2 text-sm text-ink/70">
                  <Clock className="h-4 w-4 text-gold-600" aria-hidden />
                  {operatingHours}
                </p>
              ) : null}
              {email ? (
                <p className="mt-2 flex items-center gap-2 text-sm text-ink/70">
                  <Mail className="h-4 w-4 text-gold-600" aria-hidden />
                  <a href={`mailto:${email}`} className="font-medium text-navy-800 underline">
                    {email}
                  </a>
                </p>
              ) : null}
              {whatsappEnabled ? (
                <Button asChild variant="outline" className="mt-5">
                  <a
                    href={assessmentWhatsappLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden />
                    Book a free assessment on WhatsApp
                  </a>
                </Button>
              ) : null}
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

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px]">
          <Card>
            <CardContent>
              <h2 className="text-lg font-bold text-navy-900">
                Send us an inquiry
              </h2>
              <p className="mb-6 mt-1 text-sm text-ink/70">
                Tell us what you are looking for and we will point you to the
                right programme.
              </p>
              <InquiryForm />
            </CardContent>
          </Card>
          <div className="rounded-2xl border border-gold-200 bg-gold-50 px-6 py-6">
            <h2 className="text-base font-bold text-navy-900">
              Not sure where to start?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              Browse academic learning, technology skills and professional
              development, or call us and we will help you choose.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4 bg-white">
              <Link href="/programmes">Explore programmes</Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
