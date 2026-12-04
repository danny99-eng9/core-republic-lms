export default function SiteLoading() {
  return (
    <div aria-busy="true" aria-label="Loading page">
      <div className="bg-navy-900">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="h-1 w-14 animate-pulse rounded bg-gold-500/60" />
          <div className="mt-5 h-9 w-72 max-w-full animate-pulse rounded-lg bg-white/15" />
          <div className="mt-4 h-4 w-[34rem] max-w-full animate-pulse rounded bg-white/10" />
          <div className="mt-2 h-4 w-96 max-w-full animate-pulse rounded bg-white/10" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="h-7 w-56 animate-pulse rounded-lg bg-navy-100" />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-navy-100"
            >
              <div className="aspect-[11/7] animate-pulse bg-navy-100" />
              <div className="space-y-3 p-6">
                <div className="h-5 w-3/4 animate-pulse rounded bg-navy-100" />
                <div className="h-4 w-full animate-pulse rounded bg-mist" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-mist" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
