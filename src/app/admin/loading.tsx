export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div>
        <div className="h-8 w-64 max-w-full animate-pulse rounded-lg bg-navy-100" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-mist" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-2xl border border-navy-100 bg-white p-6">
            <div className="h-9 w-16 animate-pulse rounded-lg bg-navy-100" />
            <div className="mt-3 h-4 w-28 animate-pulse rounded bg-mist" />
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded-2xl border border-navy-100 bg-white p-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-5 w-full animate-pulse rounded bg-mist" />
        ))}
      </div>
    </div>
  );
}
