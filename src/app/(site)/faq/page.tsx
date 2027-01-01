import type { Metadata } from "next";
import { PageHero, Section } from "@/components/layout/page-hero";
import { FAQS } from "@/lib/content";
import { AssessmentCta } from "@/components/layout/assessment-cta";
import { FaqAccordion } from "@/components/motion/faq-accordion";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Fees, free assessment & diagnostic test, curricula and exam preparation (IGCSE, GCSE, A-Levels, SAT, ACT), African languages, schedules, missed lessons, cancellations, safeguarding and enrolment at CORE REPUBLIC.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero title="Frequently asked questions" />
      <Section flow from="navy" to="white">
        <FaqAccordion items={FAQS} className="mx-auto max-w-3xl" />
        <div className="mx-auto mt-10 max-w-3xl">
          <AssessmentCta compact />
        </div>
      </Section>
    </>
  );
}
