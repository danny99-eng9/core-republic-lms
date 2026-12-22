import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, GraduationCap, MonitorPlay } from "lucide-react";
import { SITE_IMAGES, BRAND_HEADLINE, BRAND_TAGLINE, CONTACT_PHONE } from "@/lib/brand";
import {
  SUBJECTS,
  SUBJECT_DETAILS,
  TECHNOLOGY_SKILLS,
  LIFE_SKILLS,
  WHY_CHOOSE_US,
} from "@/lib/content";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Section } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { HeroVisual } from "@/components/hero/hero-visual";
import { TiltCard } from "@/components/motion/tilt-card";
import { EnrolmentStepper } from "@/components/motion/enrolment-stepper";
import { CtaParticles } from "@/components/motion/cta-particles";
import { HeroAudience } from "@/components/hero/hero-audience";

const PROGRAMME_CARDS = [
  {
    title: "Academic Learning",
    text: "Primary, secondary and university-level subjects — Mathematics, English, Sciences, Coding and more, taught to the U.S. Curriculum.",
    href: "/academic-learning",
    image: SITE_IMAGES.academic,
    alt: "A student studying with his laptop and notebook while a tutor assists him",
  },
  {
    title: "Technology Skills",
    text: "Coding & programming, robotics, AI fundamentals, web design and digital literacy for the world your child is growing into.",
    href: "/technology-skills",
    image: SITE_IMAGES.technology,
    alt: "A student learning to code with a robotics kit beside her laptop",
  },
  {
    title: "Professional Development",
    text: "Career-building courses and life skills — public speaking, leadership, communication and critical thinking for adults and young professionals.",
    href: "/professional-development",
    image: SITE_IMAGES.professional,
    alt: "A CORE REPUBLIC tutor delivering an online lesson from her desk",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section
        className="overflow-x-clip bg-navy-900"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 50% at 85% 0%, rgba(215,161,43,0.14), transparent 60%)",
        }}
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-400">
              {BRAND_TAGLINE}
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-white sm:text-5xl">
              {BRAND_HEADLINE}
            </h1>
            <div className="mt-6">
              <HeroAudience />
            </div>
          </div>

          {/* Hero photograph framed by the 3D Knowledge Core, floating badges */}
          <HeroVisual>
          <div className="relative">
            <div
              className="absolute -right-3 -top-3 h-full w-full rounded-[1.75rem] border border-gold-500/40"
              aria-hidden
            />
            <Image
              src={SITE_IMAGES.hero}
              alt="A CORE REPUBLIC tutor helping two school pupils with their workbook"
              width={1200}
              height={900}
              priority
              className="relative aspect-[3/2] w-full rounded-[1.75rem] object-cover shadow-2xl ring-1 ring-white/20"
            />
            <div className="animate-float absolute -left-3 top-6 flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-xl sm:-left-6">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold leading-tight text-navy-900">
                  Live online classes
                </p>
                <p className="text-xs leading-tight text-ink/60">
                  One-on-one &amp; small groups
                </p>
              </div>
            </div>
            <div className="animate-float-delayed absolute -bottom-5 right-4 flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-xl">
              <GraduationCap className="h-6 w-6 text-gold-600" aria-hidden />
              <div className="text-left">
                <p className="text-sm font-semibold leading-tight text-navy-900">
                  U.S. Curriculum
                </p>
                <p className="text-xs leading-tight text-ink/60">
                  Experienced, professional tutors
                </p>
              </div>
            </div>
          </div>
          </HeroVisual>
        </div>
      </section>

      {/* Programmes */}
      <Section>
        <Reveal>
          <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">
            Programmes for every learner
          </h2>
          <p className="mt-2 max-w-2xl text-ink/70">
            From a child&apos;s first steps in mathematics to the professional
            skills that build careers — learning that meets each student where
            they are.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PROGRAMME_CARDS.map((card, i) => (
            <Reveal key={card.title} delay={i * 60} className="h-full">
              <TiltCard className="h-full">
                <Link
                  href={card.href}
                  className="group block h-full overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm transition duration-300 hover:shadow-xl"
                >
                  <div className="overflow-hidden [transform:translateZ(24px)]">
                    <Image
                      src={card.image}
                      alt={card.alt}
                      width={880}
                      height={560}
                      className="aspect-[11/7] w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 [transform:translateZ(16px)]">
                    <h3 className="text-lg font-bold text-navy-900">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/70">
                      {card.text}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 [transform:translateZ(20px)]">
                      Explore
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden
                      />
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Subjects */}
      <Section muted>
        <Reveal>
          <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">
            Subjects we offer
          </h2>
          <p className="mt-2 max-w-2xl text-ink/70">
            Primary, secondary and university-level academic support, taught to
            the U.S. Curriculum by experienced and professional tutors.
          </p>
        </Reveal>
        <Reveal delay={60}>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {SUBJECTS.map((subject) => (
              <li key={subject}>
                <Link
                  href="/academic-learning#subjects"
                  className="group block h-full rounded-xl border border-navy-100 bg-white px-4 py-3 transition duration-300 hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md focus-visible:border-gold-400"
                >
                  <span className="flex items-center justify-between gap-2 text-sm font-semibold text-navy-900">
                    {subject}
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-gold-600 opacity-0 transition duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100"
                      aria-hidden
                    />
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-ink/60">
                    {SUBJECT_DETAILS[subject]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-8">
            <Link href="/academic-learning">More about academic learning</Link>
          </Button>
        </Reveal>
      </Section>

      {/* Skills */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <Card className="h-full transition duration-300 hover:shadow-lg">
              <CardContent>
                <h2 className="flex items-center gap-2 text-xl font-bold text-navy-900">
                  <MonitorPlay className="h-6 w-6 text-gold-600" aria-hidden />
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
          </Reveal>

          <Reveal delay={60}>
            <Card className="h-full transition duration-300 hover:shadow-lg">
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
                <Button asChild variant="outline" size="sm" className="mt-6">
                  <Link href="/professional-development">Explore life skills</Link>
                </Button>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </Section>

      {/* Why choose us */}
      <Section muted>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Reveal>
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
          </Reveal>
          <Reveal delay={60}>
            <Card className="border-gold-200 bg-gold-50">
              <CardContent>
                <h3 className="text-lg font-bold text-navy-900">
                  How enrolment works
                </h3>
                <EnrolmentStepper
                  steps={[
                    ["Create your account", "Register with your details and learning interests."],
                    ["Verify your email", "Click the link we send you to confirm your address."],
                    ["Account review", "Our team reviews and approves your account."],
                    ["Start learning", "Sign in to your dashboard to see your classes, lessons and assignments."],
                  ]}
                />
                <Button asChild variant="gold" className="mt-6">
                  <Link href="/register">Register now</Link>
                </Button>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </Section>

      {/* Closing call to action */}
      <section className="relative overflow-hidden bg-navy-950">
        <CtaParticles />
        <Reveal className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-400">
            {BRAND_TAGLINE}
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-bold text-white sm:text-4xl">
            Give your child the CORE REPUBLIC advantage
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            Registration is open now — for school learners and working
            professionals alike. Create an account, and our team will review
            it and help you take the next step.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href="/register">Create your account</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="bg-white/10 text-white hover:bg-white/20"
            >
              <a href={`tel:${CONTACT_PHONE}`}>Call {CONTACT_PHONE}</a>
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
