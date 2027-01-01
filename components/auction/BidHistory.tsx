export interface BidHistoryItem {
  id: string;
  amount: number; // minor units (paise)
  createdAt: Date | string;
  bidder: {
    name: string | null;
  };
}

interface BidHistoryProps {
  bids: BidHistoryItem[];
}

function formatRupees(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

function formatISTTime(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date) + " IST"
  );
}

/** Mask bidder names (e.g., "Rajesh" -> "R***h") for public privacy. */
function maskBidderName(name: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed) return "Anonymous";
  const firstWord = trimmed.split(/\s+/)[0];
  if (firstWord.length <= 1) return `${firstWord}***`;
  if (firstWord.length === 2) return `${firstWord[0]}***`;
  return `${firstWord[0]}***${firstWord[firstWord.length - 1]}`;
}

export function BidHistory({ bids }: BidHistoryProps) {
  const sorted = [...bids].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between border-b border-navy/15 pb-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-navy/50 mb-1">
            Recent Activity
          </p>
          <h2 className="font-display text-2xl font-medium text-navy">
            Bid history
          </h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
          Newest first · IST
        </span>
      </div>

      {sorted.length === 0 ? (
        <p className="py-4 text-sm text-navy/60">
          No bids yet. Be the first to bid.
        </p>
      ) : (
        <ul className="divide-y divide-navy/10 border-b border-navy/10">
          {sorted.map((b, index) => (
            <li
              key={b.id}
              className="flex items-center justify-between gap-3 py-2.5 text-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center font-mono text-[10px] ${
                    index === 0
                      ? "bg-gold font-semibold text-navy"
                      : "bg-navy/5 text-navy/55"
                  }`}
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <span className="font-mono text-xs text-navy/70">
                    {maskBidderName(b.bidder.name)}
                  </span>
                  {index === 0 && (
                    <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.12em] text-teal">
                      Highest
                    </span>
                  )}
                  <p className="font-mono text-[10px] text-navy/45">
                    {formatISTTime(b.createdAt)}
                  </p>
                </div>
              </div>

              <span className="font-medium tabular-nums text-navy">
                {formatRupees(b.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
