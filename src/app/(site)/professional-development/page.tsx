import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { SITE_IMAGES } from "@/lib/brand";
import { CheckCircle2 } from "lucide-react";
import { LIFE_SKILLS } from "@/lib/content";
import { AssessmentCta } from "@/components/layout/assessment-cta";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Professional Development & Life Skills",
  description:
    "Public speaking, leadership, communication, critical thinking, creative writing, study skills and problem-solving for adults, professionals and young learners. Free assessment & diagnostic test.",
};

export default function ProfessionalDevelopmentPage() {
  return (
    <>
      <PageHero
        title="Professional development"
        intro="Skills that build confident communicators and capable leaders — for adults and working professionals, university students, and young learners developing life skills."
        image={SITE_IMAGES.professional}
        imageAlt="A CORE REPUBLIC tutor delivering an online lesson from her desk"
      />
      <Section>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LIFE_SKILLS.map((skill) => (
            <li
              key={skill}
              className="flex gap-2 rounded-xl border border-navy-100 px-4 py-3 text-sm font-medium text-navy-900"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              {skill}
            </li>
          ))}
        </ul>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-navy-100 px-6 py-5">
            <h2 className="font-bold text-navy-900">For adults &amp; professionals</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              Practical, personalised development — one-on-one or in small
              groups — for leadership, communication and career growth.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/programmes#adults">Adult programmes</Link>
            </Button>
          </div>
          <div className="rounded-2xl border border-navy-100 px-6 py-5">
            <h2 className="font-bold text-navy-900">Life skills for young learners</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              Public speaking, creative writing, study skills and critical
              thinking for children and teenagers, alongside their academic
              learning.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/programmes#children">Children&apos;s programmes</Link>
            </Button>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="gold">
            <Link href="/register">Register</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/courses">Explore courses</Link>
          </Button>
        </div>
        <div className="mt-10">
          <AssessmentCta compact />
        </div>
      </Section>
    </>
  );
}
