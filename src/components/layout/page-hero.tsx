import Image from "next/image";
import { Scene, type SceneTone } from "@/components/motion/scene";

export function PageHero({
  title,
  intro,
  image,
  imageAlt,
}: {
  title: string;
  intro?: string;
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="bg-navy-900">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div
          className={
            image
              ? "grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]"
              : undefined
          }
        >
          <div>
            <div className="h-1 w-14 rounded bg-gold-500" aria-hidden />
            <h1 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
              {title}
            </h1>
            {intro ? (
              <p className="mt-3 max-w-2xl text-base text-white/75">{intro}</p>
            ) : null}
          </div>
          {image ? (
            <div className="relative hidden lg:block">
              <div
                className="absolute -bottom-3 -left-3 h-full w-full rounded-2xl border border-gold-500/40"
                aria-hidden
              />
              <Image
                src={image}
                alt={imageAlt ?? ""}
                width={880}
                height={560}
                className="relative aspect-[11/7] w-full rounded-2xl object-cover shadow-2xl ring-1 ring-white/20"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function Section({
  children,
  muted = false,
  flow = false,
  plain = false,
  from,
  to,
}: {
  children: React.ReactNode;
  muted?: boolean;
  /** Opt into the scroll-scrubbed scene flow (homepage / tutors / FAQ). */
  flow?: boolean;
  /** Background interpolation only (around sticky children). */
  plain?: boolean;
  from?: SceneTone;
  to?: SceneTone;
}) {
  const tone: SceneTone = muted ? "mist" : "white";
  if (!flow) {
    return (
      <section className={muted ? "bg-mist" : "bg-white"}>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          {children}
        </div>
      </section>
    );
  }
  return (
    <Scene
      tone={tone}
      from={from}
      to={to}
      plain={plain}
      innerClassName="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      {children}
    </Scene>
  );
}
