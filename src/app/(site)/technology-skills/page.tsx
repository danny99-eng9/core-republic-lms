import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { SITE_IMAGES } from "@/lib/brand";
import { CheckCircle2 } from "lucide-react";
import { TECHNOLOGY_SKILLS } from "@/lib/content";
import { AssessmentCta } from "@/components/layout/assessment-cta";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Technology & Future-Ready Skills for Kids, Teens & Adults",
  description:
    "Coding, robotics, AI fundamentals, digital literacy, web and graphic design, video editing and cyber safety — for children & teenagers, and for adults & professionals. Free assessment & diagnostic test.",
};

export default function TechnologySkillsPage() {
  return (
    <>
      <PageHero
        title="Technology & future-ready skills"
        intro="Practical digital skills for the modern world — coding and robotics for children and teenagers, and workplace technology for adults and professionals."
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

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-navy-100 px-6 py-5">
            <h2 className="font-bold text-navy-900">For children &amp; teenagers</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              First steps in digital literacy through to coding projects,
              robotics and AI fundamentals — building the skills your child is
              growing into, alongside their school subjects.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/programmes#children">Children&apos;s programmes</Link>
            </Button>
          </div>
          <div className="rounded-2xl border border-navy-100 px-6 py-5">
            <h2 className="font-bold text-navy-900">For adults &amp; professionals</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              Computer applications, graphic and web design, video editing,
              coding and cyber safety — practical upgrades for the workplace
              and for independent work.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link href="/programmes#adults">Adult programmes</Link>
            </Button>
          </div>
        </div>

        <p className="mt-8 max-w-3xl text-ink/75">
          Not sure of the right starting level? That is exactly what our free
          assessment &amp; diagnostic test is for.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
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
