import type { Metadata } from "next";
import { PageHero, Section } from "@/components/layout/page-hero";
import { SITE_IMAGES } from "@/lib/brand";
import { BRAND_TAGLINE } from "@/lib/brand";

export const metadata: Metadata = {
  title: "About CORE REPUBLIC",
  description:
    "CORE REPUBLIC helps children excel in school and build skills for the future, and adults build career-ready skills. U.S., UK, Canadian, Nigerian and other curricula; free assessment & diagnostic test. Learn. Develop. Grow. Transform.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="About CORE REPUBLIC"
        intro={`${BRAND_TAGLINE} CORE REPUBLIC is an educational and professional learning organisation.`}
        image={SITE_IMAGES.hero}
        imageAlt="A CORE REPUBLIC tutor helping two school pupils with their workbook"
      />
      <Section>
        <div className="max-w-3xl space-y-5 text-ink/85">
          <p>
            CORE REPUBLIC provides high-quality, personalized instruction that
            equips students with academic excellence, practical skills, and the
            confidence to thrive anywhere in the world.
          </p>
          <p>
            We serve children, teenagers, university students, independent
            learners, adults and working professionals — with programmes that
            accommodate different learning categories without assuming every
            user follows a traditional school structure.
          </p>
          <h2 className="pt-4 text-xl font-bold text-navy-900">What we teach</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>Primary and secondary academic education (U.S., UK, Canadian, Nigerian and other curricula)</li>
            <li>Special exam preparation — IGCSE, GCSE, A-Levels, 11+, SAT, ACT, AP, WAEC, NECO, JAMB</li>
            <li>African languages: Yoruba, Igbo and Hausa</li>
            <li>Free assessment &amp; diagnostic testing — one of our specialities</li>
            <li>University-level academic support</li>
            <li>Professional development</li>
            <li>Technology and digital skills training</li>
            <li>Coding, artificial intelligence fundamentals and robotics</li>
            <li>Digital literacy, graphic and web design, and video editing</li>
            <li>
              Public speaking, creative writing, critical thinking, leadership,
              communication and study skills
            </li>
          </ul>
          <h2 className="pt-4 text-xl font-bold text-navy-900">Our approach</h2>
          <p>
            Learning is personalised: one-on-one and group classes, interactive
            online lessons, and excellence-driven teaching with global
            standards. We don&apos;t just teach — we nurture confident
            learners, develop future leaders, and prepare children for global
            success.
          </p>
        </div>
      </Section>
    </>
  );
}
