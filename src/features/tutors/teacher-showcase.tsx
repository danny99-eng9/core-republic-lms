"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { TutorProfile } from "@/lib/tutors";
import {
  FeaturedTutorCard,
  SubjectChips,
  TutorPhoto,
} from "@/features/tutors/tutor-grid";
import { cn } from "@/lib/utils";

/**
 * Teachers vertical scrolling showcase (motion layer, 2027-01-01).
 *
 * The viewport pins while normal vertical scrolling advances one
 * teacher at a time. Every panel transform is scrubbed directly from
 * scroll position, so scrolling up reverses the sequence perfectly:
 * the outgoing teacher slides up, scales slightly down, fades and
 * softens; the incoming teacher rises from below with a photo
 * clip-path reveal, then name/title/bio/chips stagger in. A gentle
 * snap settles on the nearest teacher once scrolling pauses (never
 * while the user is actively scrolling, and it never traps exit at
 * either end). Index rail 01/02/03 fills with progress and is
 * clickable; prev/next controls and arrow keys (when focused) work.
 * Long bios expand with Read more inside the panel's own scroll area,
 * so the pinned sequence is never broken and nothing is truncated
 * silently. Mobile keeps the same pinned vertical flow at a lighter
 * weight (one teacher per screen height, rail along the bottom).
 * prefers-reduced-motion gets a normal stacked list.
 *
 * Teacher data comes only from src/lib/tutors.ts (single source).
 */

function TeacherPanel({
  tutor,
  index,
  total,
  progress,
  active,
}: {
  tutor: TutorProfile;
  index: number;
  total: number;
  progress: MotionValue<number>;
  active: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  // d = signed distance from this teacher's settled position, in
  // teacher units: -1 = fully below (incoming), 0 = settled,
  // +1 = fully above (outgoing).
  const distance = useCallback(
    (v: number) => v * Math.max(total - 1, 1) - index,
    [index, total]
  );
  const y = useTransform(progress, (v) => `${-distance(v) * 104}%`);
  const scale = useTransform(
    progress,
    (v) => 1 - Math.min(Math.abs(distance(v)), 1) * 0.055
  );
  const opacity = useTransform(
    progress,
    (v) => 1 - Math.min(Math.abs(distance(v)), 1) * 0.75
  );
  const filter = useTransform(
    progress,
    (v) => `blur(${Math.min(Math.abs(distance(v)), 1) * 6}px)`
  );
  const zIndex = useTransform(progress, (v) =>
    Math.round(20 - Math.abs(distance(v)) * 10)
  );
  const photoClip = useTransform(progress, (v) => {
    const d = Math.min(Math.abs(distance(v)), 1);
    return `inset(${d * 14}% ${d * 7}% ${d * 14}% ${d * 7}% round 1.25rem)`;
  });
  const pointerEvents = useTransform(progress, (v) =>
    Math.abs(distance(v)) < 0.5 ? ("auto" as const) : ("none" as const)
  );

  const visibleBio = expanded ? tutor.bio : tutor.bio.slice(0, 2);
  const hasMore = tutor.bio.length > 2;

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.18 } },
  };
  const rise = {
    hidden: { opacity: 0, y: 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.22, 0.61, 0.36, 1] as const },
    },
  };

  return (
    <motion.article
      aria-hidden={!active}
      className="absolute inset-0 will-change-transform"
      style={{ y, scale, opacity, filter, zIndex, pointerEvents }}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-xl md:grid md:grid-cols-[300px_1fr] lg:grid-cols-[340px_1fr]">
        <motion.div
          className="relative h-[24%] shrink-0 overflow-hidden md:h-full"
          style={{ clipPath: photoClip }}
        >
          <TutorPhoto
            tutor={tutor}
            width={680}
            height={850}
            className="h-full w-full text-6xl"
          />
          <span
            aria-hidden
            className="absolute bottom-3 left-3 rounded-full bg-navy-900/85 px-3 py-1 text-xs font-bold tracking-widest text-gold-400"
          >
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate={active ? "show" : "hidden"}
          className="flex min-h-0 flex-1 flex-col px-5 py-4 sm:px-7 sm:py-6"
        >
          <motion.h3
            variants={rise}
            className="text-2xl font-bold text-navy-900 lg:text-3xl"
          >
            {tutor.name}
          </motion.h3>
          {tutor.role ? (
            <motion.p
              variants={rise}
              className="mt-1 font-semibold text-gold-700"
            >
              {tutor.role}
            </motion.p>
          ) : null}
          {tutor.headline ? (
            <motion.p
              variants={rise}
              className="mt-2 font-medium text-navy-900"
            >
              {tutor.headline}
            </motion.p>
          ) : null}
          <motion.p
            variants={rise}
            className="mt-1 text-sm font-medium text-ink/60"
          >
            {tutor.credentials}
          </motion.p>
          <motion.div variants={rise}>
            <SubjectChips subjects={tutor.subjects} />
          </motion.div>

          <motion.div
            variants={rise}
            className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1 [scrollbar-width:thin]"
          >
            <div className="space-y-3 pb-2 text-sm leading-relaxed text-ink/80 lg:text-base">
              {visibleBio.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </motion.div>

          {hasMore ? (
            <motion.div variants={rise} className="shrink-0 pt-2">
              <button
                type="button"
                tabIndex={active ? 0 : -1}
                aria-expanded={expanded}
                onClick={() => setExpanded((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full border border-gold-300 bg-gold-50 px-4 py-1.5 text-sm font-semibold text-navy-900 transition hover:border-gold-500 hover:bg-gold-100"
              >
                {expanded ? "Show less" : "Read more"}
                {expanded ? (
                  <ChevronUp className="h-4 w-4" aria-hidden />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden />
                )}
              </button>
            </motion.div>
          ) : null}
        </motion.div>
      </div>
    </motion.article>
  );
}

export function TeacherShowcase({ tutors }: { tutors: TutorProfile[] }) {
  const reduced = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const programmaticUntil = useRef(0);
  const snapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const total = tutors.length;

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 32,
    mass: 0.35,
  });
  const railFill = useTransform(smoothProgress, [0, 1], [0, 1]);
  const backdrop = useTransform(
    scrollYProgress,
    total > 1 ? tutors.map((_, i) => i / (total - 1)) : [0, 1],
    // Subtle per-teacher tint, strictly inside navy/gold/white brand.
    total > 1
      ? tutors.map((_, i) => ["#f2f4f7", "#fbf6e9", "#eef3fa", "#f2f4f7"][i % 4])
      : ["#f2f4f7", "#f2f4f7"]
  );

  const scrollToTeacher = useCallback(
    (index: number) => {
      const outer = outerRef.current;
      if (!outer || total < 2) return;
      const clamped = Math.min(Math.max(index, 0), total - 1);
      const travel = outer.offsetHeight - window.innerHeight;
      const top =
        outer.getBoundingClientRect().top +
        window.scrollY +
        (clamped / (total - 1)) * Math.max(travel, 0);
      programmaticUntil.current = Date.now() + 1100;
      window.scrollTo({ top, behavior: "smooth" });
    },
    [total]
  );

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (total < 2) return;
    const position = v * (total - 1);
    const nearest = Math.round(position);
    setActive((prev) => (prev === nearest ? prev : nearest));

    // Gentle snap: only after scrolling pauses, only inside the
    // pinned range, never during a programmatic jump, and never so
    // close to either end that it could trap entering/leaving.
    if (snapTimer.current) clearTimeout(snapTimer.current);
    if (Date.now() < programmaticUntil.current) return;
    const offset = Math.abs(position - nearest);
    if (offset < 0.07 || offset > 0.5) return;
    if (v <= 0.01 || v >= 0.99) return;
    snapTimer.current = setTimeout(() => {
      if (Date.now() < programmaticUntil.current) return;
      const outer = outerRef.current;
      if (!outer) return;
      const rect = outer.getBoundingClientRect();
      // Still pinned? (outer spans the viewport)
      if (rect.top > 80 || rect.bottom < window.innerHeight - 80) return;
      scrollToTeacher(nearest);
    }, 180);
  });

  useEffect(
    () => () => {
      if (snapTimer.current) clearTimeout(snapTimer.current);
    },
    []
  );

  if (total === 0) return null;

  if (reduced) {
    return (
      <div className="mt-10 grid gap-6">
        {tutors.map((tutor) => (
          <FeaturedTutorCard key={tutor.name} tutor={tutor} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={outerRef}
      className="relative mt-8"
      style={{ height: `${Math.max(total, 1) * 115}svh` }}
    >
      <motion.div
        className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-hidden rounded-[2rem] px-3 py-4 sm:px-5 md:flex-row md:gap-5 md:px-6 md:py-6"
        style={{ backgroundColor: backdrop }}
      >
        {/* Index rail — vertical on desktop, horizontal on phones */}
        <div className="order-2 mt-3 flex shrink-0 items-center justify-between gap-3 md:order-1 md:mt-0 md:w-16 md:flex-col md:justify-center md:gap-5">
          <div
            className="relative flex items-center gap-2 md:flex-col md:gap-0"
            role="tablist"
            aria-label="Choose a teacher"
          >
            <span
              aria-hidden
              className="absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2 bg-navy-100 md:bottom-0 md:left-1/2 md:right-auto md:top-0 md:h-auto md:w-0.5 md:-translate-x-1/2 md:translate-y-0"
            />
            <motion.span
              aria-hidden
              className="absolute left-0 top-1/2 h-0.5 w-full origin-left -translate-y-1/2 bg-gold-500 md:bottom-auto md:left-1/2 md:top-0 md:h-full md:w-0.5 md:origin-top md:-translate-x-1/2 md:translate-y-0"
              style={{ scaleX: railFill, scaleY: railFill }}
            />
            {tutors.map((tutor, i) => (
              <button
                key={tutor.name}
                type="button"
                role="tab"
                aria-selected={active === i}
                aria-label={`Teacher ${i + 1}: ${tutor.name}`}
                onClick={() => scrollToTeacher(i)}
                className={cn(
                  "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border text-xs font-bold tracking-wider transition-all duration-300 md:my-3",
                  active === i
                    ? "scale-110 border-gold-500 bg-navy-900 text-gold-400 shadow-lg"
                    : "border-navy-100 bg-white text-navy-900 hover:border-gold-400"
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 md:flex-col">
            <button
              type="button"
              aria-label="Previous teacher"
              disabled={active === 0}
              onClick={() => scrollToTeacher(active - 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-navy-100 bg-white text-navy-900 transition hover:border-gold-400 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronUp className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next teacher"
              disabled={active === total - 1}
              onClick={() => scrollToTeacher(active + 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-navy-100 bg-white text-navy-900 transition hover:border-gold-400 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronDown className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* Pinned teacher stage */}
        <div
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label="Our teachers — scroll, or use arrow keys, to move between teachers"
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowRight") {
              event.preventDefault();
              scrollToTeacher(active + 1);
            } else if (
              event.key === "ArrowUp" ||
              event.key === "ArrowLeft"
            ) {
              event.preventDefault();
              scrollToTeacher(active - 1);
            }
          }}
          className="relative order-1 min-h-0 flex-1 rounded-3xl md:order-2"
        >
          <span aria-live="polite" className="sr-only">
            Teacher {active + 1} of {total}: {tutors[active]?.name}
          </span>
          {tutors.map((tutor, i) => (
            <TeacherPanel
              key={tutor.name}
              tutor={tutor}
              index={i}
              total={total}
              progress={smoothProgress}
              active={active === i}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
