import type { Metadata } from "next";
import { PageHero, Section } from "@/components/layout/page-hero";
import { SITE_IMAGES } from "@/lib/brand";
import { CheckCircle2 } from "lucide-react";
import { TECHNOLOGY_SKILLS } from "@/lib/content";

export const metadata: Metadata = { title: "Technology & Future-Ready Skills" };

export default function TechnologySkillsPage() {
  return (
    <>
      <PageHero
        title="Technology & future-ready skills"
        intro="Practical digital skills that prepare learners for the modern world — from first steps in digital literacy to coding, robotics and artificial intelligence."
        image={SITE_IMAGES.technology}
        imageAlt="A student learning to code with a robotics kit beside her laptop"
      />
      <Section>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TECHNOLOGY_SKILLS.map((skill) => (
            <li
              key={skill}
              className="flex gap-2 rounded-xl border border-navy-100 px-4 py-3 text-sm font-medium text-navy-900"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              {skill}
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-3xl text-ink/75">
          Technology programmes are available to learners across categories —
          children beginning their digital journey, students building skills
          for the future, and professionals upgrading for the workplace.
          Register to see open classes and enrol.
        </p>
      </Section>
    </>
  );
}
