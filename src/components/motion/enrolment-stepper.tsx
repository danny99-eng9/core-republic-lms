"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";

/**
 * "How enrolment works" stepper: a scroll-linked gold progress line
 * fills as the steps scroll into view, with staggered badge activation.
 * Reduced-motion users get the fully-filled static state.
 */
export function EnrolmentStepper({
  steps,
}: {
  steps: readonly (readonly [string, string])[];
}) {
  const ref = useRef<HTMLOListElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.5,
  });

  return (
    <ol ref={ref} className="relative mt-5 space-y-4 text-sm text-ink/85">
      {/* Track + scroll-linked progress line */}
      <span
        aria-hidden
        className="rail-recessed absolute bottom-3 left-[12px] top-3 w-1 rounded-full"
      />
      <motion.span
        aria-hidden
        style={{ scaleY: reducedMotion ? 1 : scaleY }}
        className="rail-fill absolute bottom-3 left-[12px] top-3 w-1 origin-top rounded-full"
      />
      {steps.map(([title, text], i) => (
        <motion.li
          key={title}
          className="relative flex gap-3"
          initial={reducedMotion ? false : { opacity: 0, x: 14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.35, delay: i * 0.12, ease: "easeOut" }}
        >
          <motion.span
            aria-hidden
            initial={
              reducedMotion
                ? false
                : { scale: 0.6, filter: "brightness(0.8) saturate(0.5)" }
            }
            whileInView={{
              scale: 1,
              filter: "brightness(1.06) saturate(1.12)",
            }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              delay: i * 0.18,
              scale: { type: "spring", stiffness: 260, damping: 16 },
              filter: { duration: 0.45, ease: "easeOut" },
            }}
            className="medallion z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-navy-950"
          >
            {i + 1}
          </motion.span>
          <span className="pt-0.5">
            <strong className="text-navy-900">{title}</strong> — {text}
          </span>
        </motion.li>
      ))}
    </ol>
  );
}
