import type { Metadata } from "next";
import { PageHero, Section } from "@/components/layout/page-hero";
import { FAQS } from "@/lib/content";

export const metadata: Metadata = { title: "Frequently Asked Questions" };

export default function FaqPage() {
  return (
    <>
      <PageHero title="Frequently asked questions" />
      <Section>
        <div className="mx-auto max-w-3xl divide-y divide-navy-100">
          {FAQS.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="cursor-pointer list-none text-base font-semibold text-navy-900 marker:hidden">
                {faq.question}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </Section>
    </>
  );
}
