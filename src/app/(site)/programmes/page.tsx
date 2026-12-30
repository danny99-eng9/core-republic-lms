import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TiltCard } from "@/components/motion/tilt-card";
import { AssessmentCta } from "@/components/layout/assessment-cta";
import { CONTACT_PHONE_INTL, CONTACT_PHONE_TEL } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Learning Programmes for Children, Teens, Adults & Professionals",
  description:
    "CORE REPUBLIC programmes separated by audience: academic learning, African languages and exam preparation (IGCSE, GCSE, A-Levels, SAT, ACT) for children & teens; professional development and technology skills for adults. Free assessment & diagnostic test.",
};

const AUDIENCES = [
  {
    id: "children",
    heading: "Children & teenagers",
    intro:
      "For parents: school subjects, coding, African languages and exam preparation — without professional courses in the way.",
    programmes: [
      {
        title: "Academic Learning",
        href: "/academic-learning",
        text: "Primary and secondary support across Mathematics, English Language, Literature, the sciences and History — supporting U.S., UK, Canadian, Nigerian and other curricula.",
      },
      {
        title: "Nigerian Languages — Igbo, Yoruba, Hausa (special emphasis)",
        href: "/academic-learning#languages",
        text: "Dedicated mother-tongue classes for children at home and in the diaspora: speaking, reading, writing and culture. Adults welcome too.",
      },
      {
        title: "Special Exam Preparation",
        href: "/academic-learning#exams",
        text: "UK: IGCSE, GCSE, A-Levels, 11+. US: SAT, ACT, AP. Canada: provincial curriculum and OSSLT/EQAO-style support. Nigeria: WAEC, NECO, JAMB.",
      },
      {
        title: "Coding & Technology Skills for Kids & Teens",
        href: "/technology-skills",
        text: "Coding and programming, robotics, AI fundamentals, digital literacy and cyber safety.",
      },
      {
        title: "Life Skills for Young Learners",
        href: "/professional-development",
        text: "Public speaking, creative writing, study skills, critical thinking and confidence.",
      },
    ],
  },
  {
    id: "adults",
    heading: "Adults & professionals",
    intro:
      "For university students, independent learners and working professionals building career-ready skills.",
    programmes: [
      {
        title: "Professional Development",
        href: "/professional-development",
        text: "Leadership development, communication skills, public speaking, critical thinking, creative writing and problem-solving.",
      },
      {
        title: "Technology Skills for the Workplace",
        href: "/technology-skills",
        text: "Digital literacy, computer applications, graphic design, video editing, web design, coding and cyber safety.",
      },
      {
        title: "University-Level Academic Support",
        href: "/academic-learning",
        text: "Subject support for university students across our academic disciplines.",
      },
    ],
  },
] as const;

export default function ProgrammesPage() {
  return (
    <>
      <PageHero
        title="Learning programmes"
        intro="Programmes separated by audience — children & teenagers on one side, adults & professionals on the other. Start with a free assessment & diagnostic test, one of our specialities."
      />
      <Section>
        {AUDIENCES.map((audience) => (
          <div key={audience.id} id={audience.id} className="mb-14 scroll-mt-24 last:mb-0">
            <h2 className="text-2xl font-bold text-navy-900">{audience.heading}</h2>
            <p className="mt-2 max-w-2xl text-ink/70">{audience.intro}</p>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {audience.programmes.map((p) => (
                <TiltCard key={p.title} className="h-full">
                  <Card className="h-full transition duration-300 hover:shadow-xl">
                    <CardContent>
                      <h3 className="text-lg font-bold text-navy-900 [transform:translateZ(16px)]">
                        {p.title}
                      </h3>
                      <p className="mt-2 text-sm text-ink/75">{p.text}</p>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="mt-5 [transform:translateZ(20px)]"
                      >
                        <Link href={p.href}>Explore →</Link>
                      </Button>
                    </CardContent>
                  </Card>
                </TiltCard>
              ))}
            </div>
          </div>
        ))}

        <Card className="mt-4">
          <CardContent>
            <h2 className="text-lg font-bold text-navy-900">Course catalogue</h2>
            <p className="mt-2 text-sm text-ink/75">
              Browse the courses currently open for enrolment. For fees and
              more details, contact us on{" "}
              <a
                href={`tel:${CONTACT_PHONE_TEL}`}
                className="font-semibold text-navy-900 underline"
              >
                {CONTACT_PHONE_INTL}
              </a>{" "}
              — we confirm fees with you directly.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="sm">
                <Link href="/courses">Explore courses</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/register">Register</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-10">
          <AssessmentCta />
        </div>
      </Section>
    </>
  );
}
