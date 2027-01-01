"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * Motion layer (2027-01-01): premium sliding-down scene flow.
 *
 * "Morph-like, but not morph": sections hand over to each other with
 * scroll-scrubbed background interpolation (navy / white / light grey),
 * clip-path inset + radius, gentle scale / translateY / opacity and a
 * whisper of blur — fully reversible on scroll up, never scroll-jacked.
 * Native scrollbar, keyboard, anchors and back/forward are untouched
 * (smooth anchor gliding is CSS scroll-behavior only; no wheel
 * inertia library, deliberately, so control always stays native).
 * prefers-reduced-motion: everything renders in normal document flow.
 */

export type SceneTone = "navy" | "white" | "mist";

const TONE_HEX: Record<SceneTone, string> = {
  navy: "#071d40",
  white: "#ffffff",
  mist: "#f2f4f7",
};

export function Scene({
  children,
  tone = "white",
  from,
  to,
  plain = false,
  className,
  innerClassName,
  style,
}: {
  children: ReactNode;
  tone?: SceneTone;
  /** Tone the background interpolates from as the scene enters. */
  from?: SceneTone;
  /** Tone the background interpolates to as the scene leaves. */
  to?: SceneTone;
  /** Background interpolation only — no transform/clip on content.
      Required around position:sticky children (teachers showcase). */
  plain?: boolean;
  className?: string;
  innerClassName?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.3, 0.72, 1],
    [
      TONE_HEX[from ?? tone],
      TONE_HEX[tone],
      TONE_HEX[tone],
      TONE_HEX[to ?? tone],
    ]
  );
  const y = useTransform(scrollYProgress, [0, 0.3, 0.72, 1], [56, 0, 0, -30]);
  const scale = useTransform(
    scrollYProgress,
    [0, 0.3, 0.72, 1],
    [0.985, 1, 1, 0.992]
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.22, 0.8, 1],
    [0.4, 1, 1, 0.85]
  );
  const filter = useTransform(
    scrollYProgress,
    [0, 0.3, 0.78, 1],
    ["blur(5px)", "blur(0px)", "blur(0px)", "blur(3px)"]
  );
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.3, 0.74, 1],
    [
      "inset(3.5% 1.4% 3.5% 1.4% round 2rem)",
      "inset(0% 0% 0% 0% round 0rem)",
      "inset(0% 0% 0% 0% round 0rem)",
      "inset(2% 0.9% 2% 0.9% round 1.5rem)",
    ]
  );

  if (reduced) {
    return (
      <section
        ref={ref}
        className={className}
        style={{ backgroundColor: TONE_HEX[tone], ...style }}
      >
        <div className={innerClassName}>{children}</div>
      </section>
    );
  }

  return (
    <motion.section
      ref={ref}
      className={className}
      style={{ backgroundColor, ...style }}
    >
      {plain ? (
        <div className={innerClassName}>{children}</div>
      ) : (
        <motion.div
          className={innerClassName}
          style={{ y, scale, opacity, filter, clipPath }}
        >
          {children}
        </motion.div>
      )}
    </motion.section>
  );
}

/**
 * Hero exit flow: as the hero scrolls away its content drifts, settles
 * back slightly and softens while the navy background interpolates
 * into the next scene's white. Reverses cleanly on scroll up.
 */
export function HeroFlow({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const backgroundColor = useTransform(
    scrollYProgress,
    [0, 0.75, 1],
    ["#071d40", "#071d40", "#ffffff"]
  );
  const y = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.975]);
  const opacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.55, 0.25]);
  const filter = useTransform(
    scrollYProgress,
    [0, 1],
    ["blur(0px)", "blur(4px)"]
  );
  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    [
      "inset(0% 0% 0% 0% round 0rem)",
      "inset(0% 1.2% 4% 1.2% round 2rem)",
    ]
  );

  if (reduced) {
    return (
      <section ref={ref} className={className} style={style}>
        {children}
      </section>
    );
  }
  return (
    <motion.section
      ref={ref}
      className={className}
      style={{ backgroundColor, ...style }}
    >
      <motion.div style={{ y, scale, opacity, filter, clipPath }}>
        {children}
      </motion.div>
    </motion.section>
  );
}

/** Subtle gold scroll-progress bar pinned to the very top edge. */
export function ScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.4,
  });
  if (reduced) return null;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gold-500"
      style={{ scaleX }}
    />
  );
}

/** Gold rule that draws itself as its scene arrives (shared anchor). */
export function GoldRule({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className={`h-1 w-14 origin-left rounded bg-gold-500 ${className}`}
      initial={reduced ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: [0.22, 0.61, 0.36, 1] }}
    />
  );
}

/**
 * Masked heading rise: the heading slides up from behind an invisible
 * mask line (~800ms cinematic ease). Content stays in the DOM and
 * readable; reduced-motion renders it plainly.
 */
export function HeadingReveal({
  children,
  className,
  as = "h2",
}: {
  children: ReactNode;
  className?: string;
  as?: "h2" | "h3";
}) {
  const reduced = useReducedMotion();
  const Tag = as;
  if (reduced) return <Tag className={className}>{children}</Tag>;
  return (
    <Tag className={className}>
      <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
        <motion.span
          className="block will-change-transform"
          initial={{ y: "112%" }}
          whileInView={{ y: "0%" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.85, ease: [0.22, 0.61, 0.36, 1] }}
        >
          {children}
        </motion.span>
      </span>
    </Tag>
  );
}

/**
 * Image frame with clip-path expansion on entry plus slow inner
 * parallax scrubbed to scroll. Wraps the existing <Image>.
 */
export function ParallaxFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-16, 16]);

  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      ref={ref}
      className={`overflow-hidden ${className}`}
      initial={{ clipPath: "inset(10% 6% 10% 6% round 1rem)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 0rem)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.95, ease: [0.22, 0.61, 0.36, 1] }}
    >
      <motion.div style={{ y, scale: 1.09 }} className="will-change-transform">
        {children}
      </motion.div>
    </motion.div>
  );
}
