import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { PageHero, Section } from "@/components/layout/page-hero";
import { FAQS } from "@/lib/content";
import { AssessmentCta } from "@/components/layout/assessment-cta";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Fees, free assessment & diagnostic test, curricula and exam preparation (IGCSE, GCSE, A-Levels, SAT, ACT), African languages, schedules, missed lessons, cancellations, safeguarding and enrolment at CORE REPUBLIC.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero title="Frequently asked questions" />
      <Section>
        <div className="mx-auto max-w-3xl divide-y divide-navy-100">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-2 py-5 text-base font-semibold text-navy-900 transition marker:hidden hover:bg-gold-50 hover:text-navy-800 focus-visible:bg-gold-50 [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-navy-100 bg-white text-gold-700 transition group-hover:border-gold-400"
                  aria-hidden
                >
                  <ChevronDown className="h-4 w-4 transition-transform duration-300 group-open:rotate-180" />
                </span>
              </summary>
              <p className="faq-answer px-2 pb-5 text-sm leading-relaxed text-ink/75">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-3xl">
          <AssessmentCta compact />
        </div>
      </Section>
    </>
  );
}
