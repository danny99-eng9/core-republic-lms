import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import {
  LOGO_PATH,
  BRAND_HEADLINE,
  BRAND_TAGLINE,
  CONTACT_PHONE,
} from "@/lib/brand";
import {
  SUBJECTS,
  TECHNOLOGY_SKILLS,
  LIFE_SKILLS,
  WHY_CHOOSE_US,
} from "@/lib/content";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Section } from "@/components/layout/page-hero";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-navy-900">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-400">
              {BRAND_TAGLINE}
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-white sm:text-5xl">
              {BRAND_HEADLINE}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Let your child learn from the professionals. CORE REPUBLIC provides
              high-quality, personalized instruction that equips students with
              academic excellence, practical skills, and the confidence to
              thrive anywhere in the world.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="gold" size="lg">
                <Link href="/register">Create your account</Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="bg-white/10 text-white hover:bg-white/20"
              >
                <Link href="/programmes">Explore programmes</Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-white/70">
              Questions? Call us on{" "}
              <a href={`tel:${CONTACT_PHONE}`} className="font-semibold text-gold-300">
                {CONTACT_PHONE}
              </a>
            </p>
          </div>
          <div className="flex justify-center lg:justify-end">
            <Image
              src={LOGO_PATH}
              alt="CORE REPUBLIC — Developing People. Building Capacity. Transforming Futures."
              width={420}
              height={420}
              priority
              className="w-full max-w-sm object-contain"
            />
          </div>
        </div>
      </section>

      {/* Subjects */}
      <Section>
        <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">
          Subjects we offer
        </h2>
        <p className="mt-2 max-w-2xl text-ink/70">
          Primary, secondary and university-level academic support, taught to
          the U.S. Curriculum by experienced and professional tutors.
        </p>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SUBJECTS.map((subject) => (
            <li
              key={subject}
              className="rounded-xl border border-navy-100 bg-white px-4 py-3 text-sm font-medium text-navy-900"
            >
              {subject}
            </li>
          ))}
        </ul>
        <Button asChild variant="outline" className="mt-8">
          <Link href="/academic-learning">More about academic learning</Link>
        </Button>
      </Section>

      {/* Skills */}
      <Section muted>
        <div className="grid gap-10 lg:grid-cols-2">
          <Card>
            <CardContent>
              <h2 className="text-xl font-bold text-navy-900">
                Technology &amp; future-ready skills
              </h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {TECHNOLOGY_SKILLS.map((skill) => (
                  <li key={skill} className="flex gap-2 text-sm text-ink/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                    {skill}
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" size="sm" className="mt-6">
                <Link href="/technology-skills">Explore technology skills</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="text-xl font-bold text-navy-900">
                Life skills we teach
              </h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {LIFE_SKILLS.map((skill) => (
                  <li key={skill} className="flex gap-2 text-sm text-ink/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                    {skill}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-ink/60">
                And many other valuable 21st-century skills.
              </p>
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* Why choose us */}
      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">
              Why choose CORE REPUBLIC?
            </h2>
            <p className="mt-3 text-ink/70">
              We don&apos;t just teach — we nurture confident learners, develop
              future leaders, and prepare children for global success.
            </p>
            <ul className="mt-6 space-y-3">
              {WHY_CHOOSE_US.map((point) => (
                <li key={point} className="flex gap-3 text-ink/90">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                  <span className="font-medium">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <Card className="border-gold-200 bg-gold-50">
            <CardContent>
              <h3 className="text-lg font-bold text-navy-900">
                How enrolment works
              </h3>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm text-ink/85">
                <li>
                  <strong>Create your account</strong> — register with your
                  details and learning interests.
                </li>
                <li>
                  <strong>Verify your email</strong> — click the link we send
                  you to confirm your address.
                </li>
                <li>
                  <strong>Account review</strong> — our team reviews and
                  approves your account.
                </li>
                <li>
                  <strong>Start learning</strong> — sign in to your dashboard
                  to see your classes, lessons and assignments.
                </li>
              </ol>
              <Button asChild variant="gold" className="mt-6">
                <Link href="/register">Register now</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </Section>
    </>
  );
}
