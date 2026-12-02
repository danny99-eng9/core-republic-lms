export function PageHero({
  title,
  intro,
}: {
  title: string;
  intro?: string;
}) {
  return (
    <section className="bg-navy-900">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="h-1 w-14 rounded bg-gold-500" aria-hidden />
        <h1 className="mt-4 text-3xl font-bold text-white sm:text-4xl">{title}</h1>
        {intro ? (
          <p className="mt-3 max-w-2xl text-base text-white/75">{intro}</p>
        ) : null}
      </div>
    </section>
  );
}

export function Section({
  children,
  muted = false,
}: {
  children: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <section className={muted ? "bg-mist" : "bg-white"}>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}
