import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { SITE_IMAGES } from "@/lib/brand";
import { CheckCircle2 } from "lucide-react";
import {
  SUBJECTS,
  CURRICULA,
  EXAM_PREPARATION_GROUPS,
} from "@/lib/content";
import { AssessmentCta } from "@/components/layout/assessment-cta";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Academic Learning, African Languages & Exam Preparation",
  description:
    "Personalised academic support for children and teenagers across U.S., UK, Canadian, Nigerian and other curricula. Yoruba, Igbo and Hausa classes, plus IGCSE, GCSE, A-Level, SAT, ACT, WAEC, NECO and JAMB exam preparation. Free assessment & diagnostic test.",
};

export default function AcademicLearningPage() {
  return (
    <>
      <PageHero
        title="Academic learning"
        intro="Personalised academic support for primary and secondary learners — supporting U.S., UK, Canadian, Nigerian and other curricula, taught by experienced and professional tutors. University-level support is also available."
        image={SITE_IMAGES.academic}
        imageAlt="A student studying with his laptop and notebook while a tutor assists him"
      />
      <Section>
        <h2 id="subjects" className="scroll-mt-24 text-xl font-bold text-navy-900">
          Subjects we offer
        </h2>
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

        <h2 className="mt-12 text-xl font-bold text-navy-900">
          Curricula we support
        </h2>
        <p className="mt-2 max-w-3xl text-ink/75">
          Not U.S. only. Tell us which curriculum your child is studying and we
          will confirm how we can support it:
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {CURRICULA.map((curriculum) => (
            <li
              key={curriculum}
              className="rounded-full border border-gold-300 bg-gold-50 px-4 py-1.5 text-sm font-medium text-navy-900"
            >
              {curriculum}
            </li>
          ))}
        </ul>

        <h2 id="exams" className="mt-12 scroll-mt-24 text-xl font-bold text-navy-900">
          Special exam preparation
        </h2>
        <p className="mt-2 max-w-3xl text-ink/75">
          Focused preparation support for special examinations across
          countries. We start with our free diagnostic test so preparation
          targets your child&apos;s actual gaps — and we are honest about what
          can be achieved in the time available.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXAM_PREPARATION_GROUPS.map((group) => (
            <div
              key={group.country}
              className="rounded-2xl border border-navy-100 px-5 py-4"
            >
              <h3 className="font-bold text-navy-900">{group.country}</h3>
              <ul className="mt-3 space-y-2 text-sm text-ink/85">
                {group.exams.map((exam) => (
                  <li key={exam} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                    {exam}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <h2 id="languages" className="mt-12 scroll-mt-24 text-xl font-bold text-navy-900">
          Nigerian languages: Igbo, Yoruba &amp; Hausa
        </h2>
        <div className="mt-3 max-w-3xl space-y-4 text-ink/75">
          <p>
            A special emphasis at CORE REPUBLIC — dedicated mother-tongue
            classes for families at home in Nigeria and in the diaspora.
            Children learn to speak, read and write Igbo, Yoruba and Hausa
            with confidence, connected to the culture and heritage carried in
            the language. Adults are welcome too. Classes are pitched at each
            learner&apos;s level, from first words to fluent discussion.
          </p>
          <p>
            Classes are personalised — one-on-one or in small groups — and
            delivered through interactive online learning, so every learner is
            known, supported and stretched at the right pace, in any time zone.
          </p>
          <p>
            Enrolment is simple: book the free assessment, register (parents
            can manage their child&apos;s account), complete enrolment, and
            classes, lessons, live sessions and assignments appear in the
            student dashboard.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="gold">
            <Link href="/register">Register</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/courses">Explore courses</Link>
          </Button>
        </div>

        <div className="mt-10">
          <AssessmentCta />
        </div>
      </Section>
    </>
  );
}
