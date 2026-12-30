import Link from "next/link";
import { ClipboardCheck, MessageCircle, Phone } from "lucide-react";
import { CONTACT_PHONE_INTL, CONTACT_PHONE_TEL } from "@/lib/brand";
import { assessmentWhatsappLink } from "@/lib/contact-config";
import { Button } from "@/components/ui/button";

/**
 * Assessment / diagnostic-test speciality block + fees contact route.
 * No prices are published (owner direction): fees are confirmed by
 * phone/WhatsApp on the published number.
 */
export function AssessmentCta({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-2xl border border-gold-200 bg-gold-50 px-6 py-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900">
        <ClipboardCheck className="h-6 w-6 text-gold-600" aria-hidden />
        Book your free assessment &amp; diagnostic test
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/80">
        Assessment and diagnostic testing is one of our specialities — and it is completely free, with no charge. We check
        the learner&apos;s current level, strengths and gaps first, so they are
        placed in the right class and we know exactly what to teach next.
        {compact
          ? ""
          : " It is the best first step before enrolment — for school subjects, exam preparation, African languages and skills programmes alike."}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button asChild variant="gold">
          <a
            href={assessmentWhatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Book on WhatsApp
          </a>
        </Button>
        <Button asChild variant="outline" className="bg-white">
          <a href={`tel:${CONTACT_PHONE_TEL}`}>
            <Phone className="h-4 w-4" aria-hidden />
            Call {CONTACT_PHONE_INTL}
          </a>
        </Button>
        <Button asChild variant="outline" className="bg-white">
          <Link href="/register">Register instead</Link>
        </Button>
      </div>
      <p className="mt-4 text-sm text-ink/70">
        For fees and more details, contact us on{" "}
        <a
          href={`tel:${CONTACT_PHONE_TEL}`}
          className="font-semibold text-navy-900 underline"
        >
          {CONTACT_PHONE_INTL}
        </a>{" "}
        — fees depend on programme, class type and schedule, so we confirm them
        with you directly.
      </p>
    </div>
  );
}
