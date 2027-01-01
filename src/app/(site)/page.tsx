import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Languages,
} from "lucide-react";
import {
  SITE_IMAGES,
  BRAND_HEADLINE,
  BRAND_TAGLINE,
  HERO_TAG,
  CONTACT_PHONE_INTL,
  CONTACT_PHONE_TEL,
} from "@/lib/brand";
import {
  SUBJECTS,
  SUBJECT_DETAILS,
  TECHNOLOGY_SKILLS,
  LIFE_SKILLS,
  WHY_CHOOSE_US,
  CURRICULA,
  EXAM_PREPARATION_GROUPS,
  FAQS,
} from "@/lib/content";
import { assessmentWhatsappLink } from "@/lib/contact-config";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Section } from "@/components/layout/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { HeroVisual } from "@/components/hero/hero-visual";
import { TiltCard } from "@/components/motion/tilt-card";
import { EnrolmentStepper } from "@/components/motion/enrolment-stepper";
import { CtaParticles } from "@/components/motion/cta-particles";
import { HeroAudience } from "@/components/hero/hero-audience";
import { AssessmentCta } from "@/components/layout/assessment-cta";
import { TUTORS } from "@/lib/tutors";
import { TeacherShowcase } from "@/features/tutors/teacher-showcase";
import { FaqAccordion } from "@/components/motion/faq-accordion";
import {
  GoldRule,
  HeadingReveal,
  HeroFlow,
  ParallaxFrame,
  Scene,
} from "@/components/motion/scene";

export const metadata: Metadata = {
  title: "Helping Children Excel in School and Build Skills for the Future",
  description:
    "CORE REPUBLIC live online classes for children, teenagers, adults and professionals. U.S., UK, Canadian, Nigerian and other curricula, IGCSE/GCSE/A-Level/SAT/ACT exam preparation, Yoruba, Igbo and Hausa classes, and a free assessment & diagnostic test. Learn. Develop. Grow. Transform.",
};

const AUDIENCE_SECTIONS = [
  {
    id: "children",
    title: "Children & teenagers",
    text: "School subjects, coding, African languages and life skills — parents never have to wade through professional courses to find what their child needs.",
    programmes: [
      ["Academic Learning", "Mathematics, English, sciences, History and more", "/academic-learning"],
      ["Coding & Technology Skills", "Coding, robotics, AI fundamentals, digital literacy", "/technology-skills"],
      ["Nigerian Languages — Igbo, Yoruba, Hausa", "Special emphasis: speaking, reading, writing & culture, at home and in the diaspora", "/academic-learning#languages"],
      ["Exam Preparation", "IGCSE, GCSE, A-Levels, 11+, SAT, ACT, AP, WAEC, NECO, JAMB", "/academic-learning#exams"],
      ["Life Skills for Young Learners", "Public speaking, creative writing, study skills, confidence", "/professional-development"],
    ],
    cta: ["Explore children's programmes", "/programmes#children"],
  },
  {
    id: "adults",
    title: "Adults & professionals",
    text: "Career-building technology, communication and leadership programmes for university students, independent learners and working professionals.",
    programmes: [
      ["Professional Development", "Leadership, communication, critical thinking, problem-solving", "/professional-development"],
      ["Technology for the Workplace", "Digital literacy, computer applications, web & graphic design, video editing, cyber safety", "/technology-skills"],
      ["Public Speaking & Creative Writing", "Present with confidence, write with impact", "/professional-development"],
      ["University-Level Support", "Academic support for university students", "/academic-learning"],
    ],
    cta: ["Explore adult programmes", "/programmes#adults"],
  },
] as const;

const PROGRAMME_CARDS = [
  {
    title: "Academic Learning",
    text: "Primary and secondary subjects — Mathematics, English, sciences, History and African languages — supporting U.S., UK, Canadian, Nigerian and other curricula.",
    href: "/academic-learning",
    image: SITE_IMAGES.academic,
    alt: "A student studying with his laptop and notebook while a tutor assists him",
  },
  {
    title: "Technology Skills",
    text: "Coding & programming, robotics, AI fundamentals, web design and digital literacy for children, teenagers and adults.",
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
      {/* Hero: HERO_TAG at top, audience phrase below it */}
      <HeroFlow
        className="overflow-x-clip bg-navy-900"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 50% at 85% 0%, rgba(215,161,43,0.14), transparent 60%)",
        }}
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <p className="text-base font-semibold tracking-wide text-gold-400">
              {HERO_TAG}
            </p>
            <div className="mt-6">
              <HeroAudience />
            </div>
          </div>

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
                    U.S. · UK · Canadian · Nigerian curricula
                  </p>
                  <p className="text-xs leading-tight text-ink/60">
                    Free assessment &amp; diagnostic test
                  </p>
                </div>
              </div>
            </div>
          </HeroVisual>
        </div>
      </HeroFlow>

      {/* Audiences separated — every programme under its audience */}
      <Section flow from="navy" to="mist">
        <Reveal>
          <GoldRule className="mb-4" />
          <HeadingReveal className="text-2xl font-bold text-navy-900 sm:text-3xl">
            Learning for children, and learning for adults — kept separate
          </HeadingReveal>
          <p className="mt-2 max-w-2xl text-ink/70">
            Choose your learner first. Every programme sits under the audience
            it belongs to.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {AUDIENCE_SECTIONS.map((audience, i) => (
            <Reveal key={audience.id} delay={i * 60} className="h-full">
              <Card id={audience.id} className="h-full scroll-mt-24">
                <CardContent>
                  <h3 className="text-xl font-bold text-navy-900">
                    {audience.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">
                    {audience.text}
                  </p>
                  <ul className="mt-5 space-y-3">
                    {audience.programmes.map(([name, detail, href]) => (
                      <li key={name}>
                        <Link
                          href={href}
                          className="group flex items-start justify-between gap-3 rounded-xl border border-navy-100 px-4 py-3 transition hover:border-gold-400 hover:shadow-md"
                        >
                          <span>
                            <span className="block text-sm font-semibold text-navy-900">
                              {name}
                            </span>
                            <span className="mt-0.5 block text-xs text-ink/60">
                              {detail}
                            </span>
                          </span>
                          <ArrowRight
                            className="mt-0.5 h-4 w-4 shrink-0 text-gold-600 transition-transform group-hover:translate-x-0.5"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Button asChild variant="gold" className="mt-6">
                    <Link href={audience.cta[1]}>{audience.cta[0]}</Link>
                  </Button>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Popular programmes — no prices; fees by phone/WhatsApp */}
      <Section muted flow from="white" to="white">
        <Reveal>
          <GoldRule className="mb-4" />
          <HeadingReveal className="text-2xl font-bold text-navy-900 sm:text-3xl">
            Popular programmes
          </HeadingReveal>
          <p className="mt-2 max-w-2xl text-ink/70">
            For fees and more details, contact us on{" "}
            <a
              href={`tel:${CONTACT_PHONE_TEL}`}
              className="font-semibold text-navy-900 underline"
            >
              {CONTACT_PHONE_INTL}
            </a>{" "}
            — we confirm fees with you directly for your learner&apos;s
            programme, class type and schedule.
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
                  <ParallaxFrame className="[transform:translateZ(24px)]">
                    <Image
                      src={card.image}
                      alt={card.alt}
                      width={880}
                      height={560}
                      className="aspect-[11/7] w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </ParallaxFrame>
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

        {/* Subjects */}
        <Reveal>
          <h3 className="mt-14 text-xl font-bold text-navy-900">
            Subjects we offer children &amp; teenagers
          </h3>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {SUBJECTS.map((subject) => (
              <li key={subject}>
                <Link
                  href="/academic-learning#subjects"
                  className="group block h-full rounded-xl border border-navy-100 bg-white px-4 py-3 transition duration-300 hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md"
                >
                  <span className="text-sm font-semibold text-navy-900">
                    {subject}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-ink/60">
                    {SUBJECT_DETAILS[subject]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Curricula & special exams */}
        <Reveal>
          <Card className="mt-10">
            <CardContent>
              <h3 className="text-lg font-bold text-navy-900">
                Curricula &amp; special exam preparation
              </h3>
              <p className="mt-2 text-sm text-ink/75">
                We support {CURRICULA.slice(0, 4).join(", ").toLowerCase()}{" "}
                and more — plus special exam preparation:
              </p>
              <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                {EXAM_PREPARATION_GROUPS.map((group) => (
                  <li key={group.country} className="flex gap-2">
                    <span className="w-16 shrink-0 font-semibold text-navy-900">
                      {group.country}
                    </span>
                    <span className="text-ink/80">{group.exams.join(" · ")}</span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" size="sm" className="mt-5">
                <Link href="/academic-learning#exams">Exam preparation details</Link>
              </Button>
            </CardContent>
          </Card>
        </Reveal>

        {/* Skills lists */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Reveal className="h-full">
            <Card className="h-full">
              <CardContent>
                <h3 className="text-lg font-bold text-navy-900">
                  Technology &amp; future-ready skills
                </h3>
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
          <Reveal delay={60} className="h-full">
            <Card className="h-full">
              <CardContent>
                <h3 className="text-lg font-bold text-navy-900">
                  Life &amp; professional skills
                </h3>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {LIFE_SKILLS.map((skill) => (
                    <li key={skill} className="flex gap-2 text-sm text-ink/85">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                      {skill}
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" size="sm" className="mt-6">
                  <Link href="/professional-development">
                    Explore professional development
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </Section>

      {/* Nigerian languages — dedicated section, special emphasis */}
      <Section flow from="mist" to="mist">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-700">
            Special emphasis
          </p>
          <HeadingReveal className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl">
            <Languages
              className="mr-2 inline h-8 w-8 shrink-0 align-[-0.2em] text-gold-600"
              aria-hidden
            />
            Nigerian Languages: Igbo, Yoruba &amp; Hausa
          </HeadingReveal>
          <p className="mt-3 max-w-3xl text-ink/75">
            Your mother tongue is your heritage. Whether your family is at home
            in Nigeria or in the diaspora — the UK, US, Canada and beyond — we
            help children (and adults too) speak, read and write Igbo, Yoruba
            and Hausa with confidence, and stay connected to the culture,
            stories and values carried in the language.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            [
              "Igbo",
              "Asụsụ Igbo",
              "Speaking, reading and writing Igbo — conversation, proverbs, culture and confidence for children growing up away from home, and for adults reconnecting with their roots.",
            ],
            [
              "Yoruba",
              "Èdè Yorùbá",
              "Speaking, reading and writing Yoruba — tones, greetings, proverbs, culture and confident conversation, from first words to fluent discussion.",
            ],
            [
              "Hausa",
              "Harshen Hausa",
              "Speaking, reading and writing Hausa — everyday conversation, culture and confidence for learners at home and across the diaspora.",
            ],
          ].map(([name, native, text], i) => (
            <Reveal key={name} delay={i * 60} className="h-full">
              <Card className="h-full border-gold-200 bg-gold-50 transition duration-300 hover:shadow-lg">
                <CardContent>
                  <h3 className="text-xl font-bold text-navy-900">{name}</h3>
                  <p className="text-sm font-semibold text-gold-700">{native}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink/80">{text}</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-ink/85">
                    {["Speaking & conversation", "Reading & writing", "Culture & heritage"].map(
                      (item) => (
                        <li key={item} className="flex gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                          {item}
                        </li>
                      )
                    )}
                  </ul>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <p className="mt-6 max-w-3xl text-sm text-ink/70">
            Classes are one-on-one or in small groups, pitched at each
            learner&apos;s level, in any time zone. Adults are welcome too.
            Start with our free assessment &amp; diagnostic test — for fees and
            more details, contact us on{" "}
            <a
              href={`tel:${CONTACT_PHONE_TEL}`}
              className="font-semibold text-navy-900 underline"
            >
              {CONTACT_PHONE_INTL}
            </a>
            .
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild variant="gold">
              <Link href="/contact#assessment">Book a free assessment</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/academic-learning#languages">
                Nigerian language classes
              </Link>
            </Button>
            <Button asChild variant="outline">
              <a href={`tel:${CONTACT_PHONE_TEL}`}>Call {CONTACT_PHONE_INTL}</a>
            </Button>
          </div>
        </Reveal>
      </Section>

      {/* Free assessment speciality */}
      <Section muted flow from="white" to="white">
        <Reveal>
          <div id="assessment" className="scroll-mt-24">
            <AssessmentCta />
          </div>
        </Reveal>
      </Section>

      {/* How enrolment works */}
      <Section flow from="mist" to="mist">
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Reveal>
            <GoldRule className="mb-4" />
            <HeadingReveal className="text-2xl font-bold text-navy-900 sm:text-3xl">
              How enrolment works
            </HeadingReveal>
            <p className="mt-3 text-ink/70">
              See what is available first — no account needed to explore.
              Registration and enrolment are easy to find whenever you are
              ready.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="gold">
                <Link href="/register">Register</Link>
              </Button>
              <Button asChild variant="outline" className="bg-white">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild variant="outline" className="bg-white">
                <Link href="/courses">Explore courses</Link>
              </Button>
            </div>
          </Reveal>
          <Reveal delay={60}>
            <Card className="border-gold-200 bg-gold-50">
              <CardContent>
                <EnrolmentStepper
                  steps={[
                    ["Explore courses", "Browse programmes for children & teens, or adults & professionals."],
                    ["Book a free assessment", "Our free diagnostic test checks level, strengths and gaps."],
                    ["Register", "Create your account — parents can register for their child."],
                    ["Complete enrolment", "Our team approves your account and places you in the right class."],
                    ["Start learning", "Sign in for your timetable, live classes, lessons and assignments."],
                  ]}
                />
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </Section>

      {/* Tutors — pinned vertical showcase (motion layer) */}
      <Section muted flow plain from="white" to="white">
        <Reveal>
          <GoldRule className="mb-4" />
          <HeadingReveal className="text-2xl font-bold text-navy-900 sm:text-3xl">
            Meet our tutors
          </HeadingReveal>
          <div className="mt-3 max-w-3xl space-y-3 text-ink/75">
            <p>
              CORE REPUBLIC classes are led by experienced and professional
              tutors who specialise in their subjects — and every tutor account
              is created and verified by our administration team.
            </p>
            <p>
              We are a growing team, led by our CEO below. More full tutor
              profiles (photographs, qualifications and specialisations) are
              being added as more teachers join us. When you enrol, your
              assigned tutor is confirmed with you and appears in your
              dashboard.
            </p>
          </div>
        </Reveal>
        <TeacherShowcase tutors={TUTORS} />
        <Button asChild variant="outline" className="mt-6">
          <Link href="/tutors">About our tutors</Link>
        </Button>
      </Section>

      {/* Why choose us */}
      <Section flow from="mist" to="mist">
        <Reveal>
          <p className="text-xl font-bold text-gold-600 sm:text-2xl">
            {BRAND_HEADLINE}
          </p>
          <HeadingReveal className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl">
            Why choose CORE REPUBLIC?
          </HeadingReveal>
          <p className="mt-3 max-w-2xl text-ink/70">
            We don&apos;t just teach — we nurture confident learners, develop
            future leaders, and prepare children for global success.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {WHY_CHOOSE_US.map((point) => (
              <li key={point} className="flex gap-3 text-ink/90">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />
                <span className="font-medium">{point}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-2xl text-sm text-ink/70">
            <span className="font-semibold text-navy-900">
              Your data is protected.
            </span>{" "}
            Encrypted connections, admin-verified tutors, private files and
            parent-managed children&apos;s accounts — and we never sell your
            data.{" "}
            <Link href="/privacy" className="font-medium text-navy-800 underline">
              Read our Privacy &amp; Data Protection page
            </Link>
            .
          </p>
        </Reveal>
      </Section>

      {/* FAQs preview */}
      <Section muted flow from="white" to="navy">
        <Reveal>
          <GoldRule className="mb-4" />
          <HeadingReveal className="text-2xl font-bold text-navy-900 sm:text-3xl">
            Frequently asked questions
          </HeadingReveal>
          <FaqAccordion items={FAQS.slice(0, 5)} className="mt-6 max-w-3xl" />
          <Button asChild variant="outline" className="mt-6">
            <Link href="/faq">See all FAQs</Link>
          </Button>
        </Reveal>
      </Section>

      {/* Final enrolment CTA */}
      <Scene
        tone="navy"
        from="mist"
        className="relative overflow-hidden bg-navy-950"
        innerClassName="relative"
      >
        <CtaParticles />
        <Reveal className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-400">
            {BRAND_TAGLINE}
          </p>
          <HeadingReveal className="mx-auto mt-3 max-w-2xl text-3xl font-bold text-white sm:text-4xl">
            Start with a free assessment &amp; diagnostic test
          </HeadingReveal>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            For school learners and working professionals alike. Book the free
            assessment, or register now and our team will help you take the
            next step. For fees and more details, contact us on{" "}
            {CONTACT_PHONE_INTL}.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href="/register">Register now</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="bg-white/10 text-white hover:bg-white/20"
            >
              <a
                href={assessmentWhatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
              >
                Book a free assessment
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              className="bg-white/10 text-white hover:bg-white/20"
            >
              <a href={`tel:${CONTACT_PHONE_TEL}`}>Call {CONTACT_PHONE_INTL}</a>
            </Button>
          </div>
        </Reveal>
      </Scene>
    </>
  );
}
