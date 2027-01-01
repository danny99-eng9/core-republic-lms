import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { TUTORS } from "@/lib/tutors";
import { TeacherShowcase } from "@/features/tutors/teacher-showcase";
import { AssessmentCta } from "@/components/layout/assessment-cta";

export const metadata: Metadata = {
  title: "Tutors & Instructors",
  description:
    "Meet Mr. Olusola Onyenekan, CEO of CORE Republic, and Naomi Ojeagbase Omolegho, Mathematics & Science Specialist — plus our experienced, admin-verified tutors. More profiles are being added as teachers join. Book a free assessment & diagnostic test.",
};

export default function TutorsPage() {
  return (
    <>
      <PageHero
        title="Tutors & instructors"
        intro="Experienced and professional tutors, teaching to global standards."
      />
      <Section flow plain from="navy" to="white">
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
            We are a growing team, led by our CEO below. More full tutor
            profiles — photographs, qualifications, experience and
            specialisations — are being added here as more teachers join us.
            Credibility matters to us, and we would rather publish real
            profiles than fill this page for show.
          </p>
          <p>
            Interested in learning with us? Book a free assessment &amp;
            diagnostic test, or create an account, and our team will match you
            with the right tutor for your goals.
          </p>
          <Button asChild variant="gold">
            <Link href="/register">Create your account</Link>
          </Button>
        </div>
        {/* Real profiles from src/lib/tutors.ts — same pinned vertical
            showcase as the homepage (single data source). */}
        <TeacherShowcase tutors={TUTORS} />
        <div className="mt-10">
          <AssessmentCta compact />
        </div>
      </Section>
    </>
  );
}
