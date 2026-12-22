/**
 * Ambient golden particle drift for the final CTA band.
 * Pure CSS animation (see .cta-particle in globals.css), deterministic
 * particle field so server and client markup match, zero WebGL.
 * Fully stilled by prefers-reduced-motion.
 */

// Deterministic pseudo-random field (seeded LCG) — stable across renders.
function particles(count: number) {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${(rand() * 100).toFixed(2)}%`,
    bottom: `${(rand() * 55).toFixed(2)}%`,
    size: 2 + rand() * 3,
    duration: `${(9 + rand() * 8).toFixed(1)}s`,
    delay: `${(-rand() * 14).toFixed(1)}s`,
    driftX: `${Math.round((rand() - 0.5) * 90)}px`,
    opacity: (0.35 + rand() * 0.5).toFixed(2),
  }));
}

const PARTICLES = particles(36);

export function CtaParticles() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 55% 60% at 50% 110%, rgba(215,161,43,0.16), transparent 65%), radial-gradient(ellipse 40% 45% at 85% 0%, rgba(0,210,148,0.07), transparent 60%)",
      }}
    >
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="cta-particle absolute rounded-full bg-gold-400"
          style={
            {
              left: p.left,
              bottom: p.bottom,
              width: p.size,
              height: p.size,
              boxShadow: "0 0 8px rgba(215,161,43,0.8)",
              "--particle-duration": p.duration,
              "--particle-x": p.driftX,
              "--particle-opacity": p.opacity,
              animationDelay: p.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
