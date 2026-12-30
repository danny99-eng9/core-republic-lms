"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { BRAND_HEADLINE, CONTACT_PHONE_INTL, CONTACT_PHONE_TEL } from "@/lib/brand";
import { assessmentWhatsappLink } from "@/lib/contact-config";
import { cn } from "@/lib/utils";

/**
 * Hero audience toggle: Kids & Teens / Adults & Professionals.
 * The main phrase speaks to the chosen audience; the initial brand
 * phrase ("Learn. Develop. Grow. Transform.") sits directly below it.
 * CTAs per owner direction: Explore courses + Book an assessment.
 */

type Audience = "kids" | "adults";

const COPY: Record<
  Audience,
  {
    headline: string;
    subcopy: string;
    exploreHref: string;
    exploreLabel: string;
  }
> = {
  kids: {
    headline: "Helping Children Excel in School and Build Skills for the Future",
    subcopy:
      "Live online classes for children and teenagers — Mathematics, English, sciences, coding and African languages (Yoruba, Igbo, Hausa), supporting U.S., UK, Canadian, Nigerian and other curricula, with special exam preparation for IGCSE, GCSE, A-Levels, SAT, ACT and more. Start with a free assessment & diagnostic test.",
    exploreHref: "/courses",
    exploreLabel: "Explore courses",
  },
  adults: {
    headline: "Helping Adults and Professionals Build Skills That Move Careers Forward",
    subcopy:
      "University students, independent learners and working professionals: build career-ready technology, communication and leadership skills through interactive online learning — personalised one-on-one or in small groups, taught by experienced and professional tutors.",
    exploreHref: "/programmes#adults",
    exploreLabel: "Explore courses",
  },
};

export function HeroAudience() {
  const [audience, setAudience] = useState<Audience>("kids");
  const reducedMotion = useReducedMotion();
  const copy = COPY[audience];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Choose your audience"
        className="inline-flex rounded-full border border-white/20 bg-white/5 p-1"
      >
        {(
          [
            ["kids", "Kids & Teens"],
            ["adults", "Adults & Professionals"],
          ] as [Audience, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            role="tab"
            aria-selected={audience === value}
            onClick={() => setAudience(value)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition",
              audience === value
                ? "bg-gold-500 text-navy-950"
                : "text-white/75 hover:text-white"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={audience}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <h1 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-5xl">
            {copy.headline}
          </h1>
          <p className="mt-4 text-xl font-semibold text-gold-400">
            {BRAND_HEADLINE}
          </p>
          <p className="mt-4 max-w-xl text-lg text-white/80">{copy.subcopy}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href={copy.exploreHref}>{copy.exploreLabel}</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/contact#assessment">Book a free assessment</Link>
            </Button>
          </div>
        </motion.div>
      </AnimatePresence>

      <p className="mt-6 text-sm text-white/70">
        Questions or fees? Call or WhatsApp us on{" "}
        <a
          href={`tel:${CONTACT_PHONE_TEL}`}
          className="font-semibold text-gold-300"
        >
          {CONTACT_PHONE_INTL}
        </a>{" "}
        ·{" "}
        <a
          href={assessmentWhatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-gold-300 underline"
        >
          WhatsApp us
        </a>
      </p>
    </div>
  );
}
