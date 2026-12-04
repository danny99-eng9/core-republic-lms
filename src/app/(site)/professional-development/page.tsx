import type { Metadata } from "next";
import { PageHero, Section } from "@/components/layout/page-hero";
import { SITE_IMAGES } from "@/lib/brand";
import { CheckCircle2 } from "lucide-react";
import { LIFE_SKILLS } from "@/lib/content";

export const metadata: Metadata = { title: "Professional Development" };

export default function ProfessionalDevelopmentPage() {
  return (
    <>
      <PageHero
        title="Professional development"
        intro="Skills that build confident communicators and capable leaders — for students preparing for the future and professionals investing in their growth."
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
        <p className="mt-8 max-w-3xl text-ink/75">
          Professional development at CORE REPUBLIC is practical and
          personalised, with one-on-one and group options. Create an account
          to register your interest and see open programmes.
        </p>
      </Section>
    </>
  );
}
