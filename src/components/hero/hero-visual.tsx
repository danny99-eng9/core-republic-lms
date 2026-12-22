"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * Hero visual frame: layers the 3D Knowledge Core behind the existing
 * hero photograph and floating badges, with gentle pointer parallax.
 *
 * - WebGL loads client-only (next/dynamic, ssr:false) behind a static
 *   SVG/CSS orbit fallback.
 * - Phones get the same low-poly WebGL scene at a capped pixel ratio;
 *   only prefers-reduced-motion keeps the static/CSS fallback.
 * - The render loop pauses when scrolled out of view or tab hidden.
 */

const KnowledgeCore = dynamic(
  () => import("@/components/hero/knowledge-core"),
  { ssr: false, loading: () => <OrbitFallback /> }
);

/** Static navy/gold orbit silhouette — loading, mobile, reduced-motion. */
export function OrbitFallback() {
  return (
    <div className="relative h-full w-full" aria-hidden>
      <div className="absolute left-[62%] top-[38%] aspect-square w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1a4476] shadow-[inset_-18px_-18px_36px_rgba(0,0,0,0.45),inset_12px_12px_28px_rgba(215,161,43,0.18)] ring-1 ring-gold-500/30" />
      <div className="animate-orbit absolute left-1/2 top-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold-500/80 [transform:translate(-50%,-50%)_rotate(-14deg)_scaleY(0.42)]" />
      <div className="animate-orbit-rev absolute left-1/2 top-1/2 aspect-square w-[134%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold-400/60 [transform:translate(-50%,-50%)_rotate(18deg)_scaleY(0.38)]" />
      <span className="absolute left-[16%] top-[30%] h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(0,210,148,0.9)]" />
      <span className="absolute right-[12%] top-[58%] h-2 w-2 rounded-full bg-gold-400 shadow-[0_0_10px_rgba(215,161,43,0.9)]" />
      <span className="absolute bottom-[18%] left-[30%] h-2 w-2 rounded-full bg-gold-500 shadow-[0_0_10px_rgba(215,161,43,0.9)]" />
    </div>
  );
}

/**
 * Floating acrylic nameplate with a gentle damped framer-motion float.
 * MotionConfig reducedMotion="user" stills the transform automatically.
 */
export function FloatingBadge({
  children,
  className,
  duration = 5.5,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -6, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

export function HeroVisual({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [useWebGL, setUseWebGL] = useState(false);
  const [active, setActive] = useState(true);
  const [finePointer, setFinePointer] = useState(false);

  // Mounted-plaque pointer parallax: max ~5deg, fine pointers only.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-1, 1], [5, -5]), {
    stiffness: 140,
    damping: 20,
    mass: 0.7,
  });
  const rotateY = useSpring(useTransform(px, [-1, 1], [-5, 5]), {
    stiffness: 140,
    damping: 20,
    mass: 0.7,
  });

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setUseWebGL(!reduced.matches);
    update();
    reduced.addEventListener("change", update);
    return () => reduced.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let inView = true;
    const sync = () => setActive(inView && !document.hidden);
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        sync();
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function onPointerMove(event: React.PointerEvent) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((event.clientY - rect.top) / rect.height) * 2 - 1,
    };
    if (finePointer && useWebGL) {
      px.set(pointerRef.current.x);
      py.set(pointerRef.current.y);
    }
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
        px.set(0);
        py.set(0);
      }}
      className="relative mx-auto w-full max-w-xl lg:mx-0"
    >
      {/* 3D / fallback backdrop layer, framing the photograph */}
      <div
        className="pointer-events-none absolute -inset-x-10 -inset-y-12 sm:-inset-x-16 lg:-inset-x-24 lg:-inset-y-16"
        aria-hidden
      >
        {useWebGL ? (
          <KnowledgeCore active={active} pointerRef={pointerRef} />
        ) : (
          <OrbitFallback />
        )}
      </div>
      <motion.div
        style={{ rotateX, rotateY, transformPerspective: 1100 }}
        className="relative z-10 px-2 py-4 will-change-transform sm:px-6"
      >
        {children}
      </motion.div>
    </div>
  );
}
