"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * True single-open FAQ accordion (motion layer, 2027-01-01).
 *
 * Only one answer is ever open: a coordinated delay collapses
 * the currently open answer fully before the newly selected one opens,
 * so two answers are never visibly open together. Clicking the open
 * question closes it, leaving all closed. Height animates via measured
 * auto height with opacity + slight translateY; chevron rotates; the
 * active question highlights navy/gold. Real buttons with
 * aria-expanded / aria-controls and labelled regions; Enter/Space work
 * natively; reduced-motion opens/closes instantly. overflow-anchor is
 * disabled on the list so collapsing an item above never makes the
 * page jump under the reader.
 */
export function FaqAccordion({
  items,
  className,
}: {
  items: readonly FaqItem[];
  className?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  // When switching, the new panel waits for the previous collapse to
  // finish, so two answers are never visibly open together.
  const [enterDelay, setEnterDelay] = useState(0);
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  return (
    <div
      className={cn("divide-y divide-navy-100 [overflow-anchor:none]", className)}
    >
      {items.map((faq, index) => {
        const open = openIndex === index;
        const buttonId = `faq-${uid}-button-${index}`;
        const panelId = `faq-${uid}-panel-${index}`;
        return (
          <div key={faq.question}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => {
                  setEnterDelay(
                    !reduced && openIndex !== null && !open ? 0.3 : 0
                  );
                  setOpenIndex(open ? null : index);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-4 rounded-lg border-l-4 px-3 py-4 text-left text-base font-semibold transition-colors duration-300 sm:py-5",
                  open
                    ? "border-gold-500 bg-gold-50 text-navy-900"
                    : "border-transparent text-navy-900 hover:bg-gold-50 hover:text-navy-800"
                )}
              >
                <span>{faq.question}</span>
                <span
                  aria-hidden
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-white text-gold-700 transition-colors duration-300",
                    open ? "border-gold-400" : "border-navy-100"
                  )}
                >
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform duration-[400ms] ease-in-out",
                      open && "rotate-180"
                    )}
                  />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false} mode="wait">
              {open ? (
                <motion.div
                  key="panel"
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={
                    reduced ? false : { height: 0, opacity: 0 }
                  }
                  animate={{ height: "auto", opacity: 1 }}
                  exit={
                    reduced
                      ? { height: 0, opacity: 0, transition: { duration: 0 } }
                      : {
                          height: 0,
                          opacity: 0,
                          transition: {
                            duration: 0.3,
                            ease: [0.4, 0, 0.2, 1],
                          },
                        }
                  }
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          duration: 0.42,
                          delay: enterDelay,
                          ease: [0.4, 0, 0.2, 1],
                        }
                  }
                  className="overflow-hidden"
                >
                  <motion.p
                    initial={reduced ? false : { y: -6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: 0.38,
                            delay: enterDelay + 0.06,
                            ease: "easeOut",
                          }
                    }
                    className="px-3 pb-5 pt-1 text-sm leading-relaxed text-ink/75"
                  >
                    {faq.answer}
                  </motion.p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
