import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CONTACT_CONFIG, whatsappLink } from "@/lib/contact-config";
import { InquiryForm } from "@/features/contact/inquiry-form";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const { phone, email, operatingHours, whatsappEnabled } = CONTACT_CONFIG;

  return (
    <>
      <PageHero
        title="Contact CORE REPUBLIC"
        intro="We are happy to answer questions about programmes, enrolment and classes."
      />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="surface-raised-lift">
            <CardContent>
              <Phone className="h-6 w-6 text-gold-600" aria-hidden />
              <h2 className="mt-3 text-lg font-bold text-navy-900">Call us</h2>
              <p className="mt-1 text-sm text-ink/70">
                Speak directly with the CORE REPUBLIC team.
              </p>
              <a
                href={`tel:${phone}`}
                className="surface-recessed mt-3 block rounded-xl px-4 py-3 text-2xl font-bold tracking-wide text-navy-900"
              >
                {phone}
              </a>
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
                    href={whatsappLink(
                      "Hello CORE REPUBLIC, I have a question about your programmes."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden />
                    Chat on WhatsApp
                  </a>
                </Button>
              ) : null}
            </CardContent>
          </Card>
          <Card className="surface-raised-lift">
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
          <div className="surface-parchment rounded-2xl px-6 py-6">
            <h2 className="text-base font-bold text-navy-900">
              Not sure where to start?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              Browse academic learning, technology skills and professional
              development, or call us and we will help you choose.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/programmes">Explore programmes</Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
