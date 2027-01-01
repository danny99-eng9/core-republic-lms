"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Fades and rises content into view the first time it approaches the
 * viewport. Crisp 300ms CSS transition (see globals.css) triggered early
 * via a generous rootMargin, so cards are never left invisible under a
 * visible heading or caught mid-fade while scrolling. Elements already
 * in view on mount reveal immediately. Disabled for reduced-motion
 * users via globals.css.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  /** Stagger delay in ms; keep tight (50–70ms steps). Capped at 210ms. */
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-visible");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      // Start entering ~120px before reaching the viewport edge.
      { threshold: 0.02, rootMargin: "0px 0px 120px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cappedDelay = Math.min(Math.max(delay, 0), 210);

  return (
    <div
      ref={ref}
      className={className ? `reveal ${className}` : "reveal"}
      style={
        cappedDelay ? { transitionDelay: `${cappedDelay}ms` } : undefined
      }
    >
      {children}
    </div>
  );
}
