export function DiscoverSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl px-6 md:px-12 py-12 md:py-16 animate-pulse"
      aria-busy="true"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <div className="h-3 w-40 bg-navy/10" />
          <div className="h-10 w-64 bg-navy/10" />
        </div>
        <div className="h-11 w-full md:w-[440px] bg-navy/10" />
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-8 w-24 bg-navy/10" />
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between border-y border-navy/10 py-4">
        <div className="h-9 w-72 bg-navy/10" />
        <div className="h-4 w-16 bg-navy/10" />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/3] w-full bg-navy/10" />
            <div className="h-3 w-24 bg-navy/10" />
            <div className="h-5 w-4/5 bg-navy/10" />
            <div className="h-3 w-32 bg-navy/10" />
            <div className="h-6 w-20 bg-navy/10" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DiscoverLoading() {
  return <DiscoverSkeleton />;
}
