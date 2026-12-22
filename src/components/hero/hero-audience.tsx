"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CONTACT_PHONE } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * Hero audience toggle: Kids & Teens / Adults & Professionals.
 * Swaps only the subcopy and CTA emphasis, using claims already made
 * elsewhere on the site (U.S. Curriculum, one-on-one and group classes,
 * professional/life skills) — aligning the homepage with /about,
 * /programmes and /register, which serve both audiences.
 */

type Audience = "kids" | "adults";

const COPY: Record<
  Audience,
  { subcopy: string; primary: string; secondaryHref: string; secondary: string }
> = {
  kids: {
    subcopy:
      "Let your child learn from the professionals. CORE REPUBLIC provides high-quality, personalized instruction that equips students with academic excellence, practical skills, and the confidence to thrive anywhere in the world.",
    primary: "Create your account",
    secondaryHref: "/programmes",
    secondary: "Explore programmes",
  },
  adults: {
    subcopy:
      "University students, independent learners and working professionals: build career-ready technology, communication and leadership skills through interactive online learning — personalised one-on-one or in small groups, taught by experienced and professional tutors.",
    primary: "Create your account",
    secondaryHref: "/professional-development",
    secondary: "Explore professional development",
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
        className="surface-recessed-dark inline-flex rounded-full p-1"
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
              "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              audience === value
                ? "font-semibold text-navy-950"
                : "text-white/75 hover:text-white"
            )}
          >
            {audience === value ? (
              <motion.span
                layoutId="audience-thumb"
                aria-hidden
                transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                className="thumb-gold absolute inset-0 rounded-full"
              />
            ) : null}
            <span className="relative z-10">{label}</span>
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
          <p className="mt-5 max-w-xl text-lg text-white/80">{copy.subcopy}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg" className="shimmer-once">
              <Link href="/register">{copy.primary}</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="btn-glass-tactile text-white"
            >
              <Link href={copy.secondaryHref}>{copy.secondary}</Link>
            </Button>
          </div>
        </motion.div>
      </AnimatePresence>

      <p className="mt-6 text-sm text-white/70">
        Questions? Call us on{" "}
        <a href={`tel:${CONTACT_PHONE}`} className="font-semibold text-gold-300">
          {CONTACT_PHONE}
        </a>
      </p>
    </div>
  );
}
