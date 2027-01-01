export function AuctionDetailSkeleton() {
  return (
    <div
      className="mx-auto max-w-7xl px-6 md:px-12 py-10 md:py-14 animate-pulse"
      aria-busy="true"
    >
      <div className="mb-6 h-3 w-48 bg-navy/10" />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="aspect-[4/3] w-full bg-navy/10" />
          <div className="grid grid-cols-4 gap-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-navy/10" />
            ))}
          </div>
          <div className="space-y-3 pt-4">
            <div className="h-3 w-28 bg-navy/10" />
            <div className="h-9 w-3/4 bg-navy/10" />
            <div className="h-4 w-full bg-navy/10" />
            <div className="h-4 w-5/6 bg-navy/10" />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="h-80 w-full bg-navy/15" />
          <div className="h-24 w-full bg-navy/10" />
          <div className="h-48 w-full bg-navy/10" />
        </div>
      </div>
    </div>
  );
}

export default function AuctionDetailLoading() {
  return <AuctionDetailSkeleton />;
}
