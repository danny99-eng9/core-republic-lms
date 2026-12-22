import type { Metadata } from "next";
import { PageHero, Section } from "@/components/layout/page-hero";
import { SITE_IMAGES } from "@/lib/brand";
import { CheckCircle2 } from "lucide-react";
import { SUBJECTS } from "@/lib/content";

export const metadata: Metadata = { title: "Academic Learning" };

export default function AcademicLearningPage() {
  return (
    <>
      <PageHero
        title="Academic learning"
        intro="Personalised academic support for primary and secondary learners, and university-level students — taught to the U.S. Curriculum by experienced and professional tutors."
        image={SITE_IMAGES.academic}
        imageAlt="A student studying with his laptop and notebook while a tutor assists him"
      />
      <Section>
        <h2 id="subjects" className="scroll-mt-24 text-xl font-bold text-navy-900">Subjects we offer</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SUBJECTS.map((subject) => (
            <li
              key={subject}
              className="flex gap-2 rounded-xl border border-navy-100 px-4 py-3 text-sm font-medium text-navy-900"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              {subject}
            </li>
          ))}
        </ul>
        <div className="mt-10 max-w-3xl space-y-4 text-ink/75">
          <p>
            Classes are personalised — one-on-one or in small groups — and
            delivered through interactive online learning, so every learner is
            known, supported and stretched at the right pace.
          </p>
          <p>
            Enrolment begins with an account on this platform. Once your
            account is approved, your classes, lessons, live sessions and
            assignments all appear in your student dashboard.
          </p>
        </div>
      </Section>
    </>
  );
}
