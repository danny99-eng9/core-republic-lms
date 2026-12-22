import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TiltCard } from "@/components/motion/tilt-card";

export const metadata: Metadata = { title: "Learning Programmes" };

const PROGRAMMES = [
  {
    title: "Academic Learning",
    href: "/academic-learning",
    text: "Primary, secondary and university-level support across Mathematics, English Language, Literature, the sciences, History and Nigerian languages — following the U.S. Curriculum.",
  },
  {
    title: "Technology & Future-Ready Skills",
    href: "/technology-skills",
    text: "Coding and programming, AI fundamentals, robotics, digital literacy, computer applications, graphic design, video editing, web design and cyber safety.",
  },
  {
    title: "Professional Development",
    href: "/professional-development",
    text: "Public speaking, creative writing, critical thinking, leadership development, communication skills, study skills and problem-solving for learners and working professionals.",
  },
  {
    title: "Course Catalogue",
    href: "/courses",
    text: "Browse the courses currently open for enrolment. The catalogue is managed by the CORE REPUBLIC team and grows as new classes open.",
  },
];

export default function ProgrammesPage() {
  return (
    <>
      <PageHero
        title="Learning programmes"
        intro="Programmes for children, teenagers, university students, independent learners, adults and working professionals."
      />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {PROGRAMMES.map((p) => (
            <TiltCard key={p.href} className="h-full">
              <Card className="h-full transition duration-300 hover:shadow-xl">
                <CardContent>
                  <h2 className="text-lg font-bold text-navy-900 [transform:translateZ(16px)]">
                    {p.title}
                  </h2>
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
      </Section>
    </>
  );
}
