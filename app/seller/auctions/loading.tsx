export default function SellerAuctionsLoading() {
  return (
    <div className="space-y-8 animate-pulse" aria-busy="true">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="h-3 w-36 bg-navy/10" />
          <div className="h-9 w-60 bg-navy/10" />
        </div>
        <div className="h-9 w-36 bg-gold/40" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="h-9 w-96 bg-navy/10" />
        <div className="h-9 w-52 bg-navy/10" />
      </div>

      <div className="divide-y divide-navy/10 border-t border-navy/10">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-16 bg-navy/10" />
              <div className="space-y-2">
                <div className="h-2.5 w-24 bg-navy/10" />
                <div className="h-4 w-52 bg-navy/10" />
              </div>
            </div>
            <div className="h-4 w-36 bg-navy/10" />
            <div className="h-4 w-24 bg-navy/10" />
            <div className="h-7 w-20 bg-navy/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
