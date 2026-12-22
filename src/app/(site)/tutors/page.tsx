import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { TUTORS } from "@/lib/tutors";
import { TutorGrid } from "@/features/tutors/tutor-grid";

export const metadata: Metadata = { title: "Tutors & Instructors" };

export default function TutorsPage() {
  return (
    <>
      <PageHero
        title="Tutors & instructors"
        intro="Experienced and professional tutors, teaching to global standards."
      />
      <Section>
        <div className="max-w-3xl space-y-5 text-ink/85">
          <p>
            CORE REPUBLIC classes are led by experienced and professional
            tutors who specialise in their subjects and skills areas — from
            Mathematics and the sciences to coding, robotics and public
            speaking.
          </p>
          <p>
            Tutor accounts on this platform are created by the CORE REPUBLIC
            administration team, so every instructor teaching your child or
            your class has been verified by us. When you enrol, your assigned
            tutors appear inside your dashboard with your classes.
          </p>
          <p>
            Interested in learning with us? Create an account and our team
            will match you with the right tutor for your goals.
          </p>
          <Button asChild variant="gold">
            <Link href="/register">Create your account</Link>
          </Button>
        </div>
        {/* Real profiles appear here once added in src/lib/tutors.ts. */}
        <TutorGrid tutors={TUTORS} />
      </Section>
    </>
  );
}
