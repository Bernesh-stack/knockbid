import Image from "next/image";
import Link from "next/link";
import { requireUser } from "@/lib/auth/helpers";
import { formatINR } from "@/lib/data/mock-auctions";
import { SELLER_RESULTS } from "@/lib/data/mock-seller";

export default async function SellerResultsPage() {
  await requireUser();

  const soldCount = SELLER_RESULTS.filter((r) => r.sold).length;
  const totalWinningPaise = SELLER_RESULTS.reduce(
    (sum, r) => sum + r.amountPaise,
    0
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Closed Auctions Statement
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            Sales results
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-6 font-sans text-xs text-navy/65">
            <span>
              Lots sold{" "}
              <strong className="font-mono font-semibold text-navy">
                {soldCount} of {SELLER_RESULTS.length}
              </strong>
            </span>
            <span>
              Total winning bids{" "}
              <strong className="font-mono font-semibold tabular-nums text-navy">
                {formatINR(totalWinningPaise)}
              </strong>
            </span>
          </div>
        </div>
      </header>

      <ul className="divide-y divide-navy/10 border-t border-navy/15">
        {SELLER_RESULTS.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 py-5"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-navy/5">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                  {item.lotNumber} · {item.closedAt}
                </p>
                <p className="truncate font-display text-lg font-medium text-navy">
                  {item.title}
                </p>
                <p className="font-sans text-xs text-navy/60">{item.subtext}</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <span className="font-sans text-sm font-semibold tabular-nums text-navy">
                {formatINR(item.amountPaise)}
              </span>
              <Link
                href={item.sold ? "/seller/auctions" : "/seller/products/new"}
                className="font-sans text-xs font-semibold text-navy underline underline-offset-4 hover:text-teal transition"
              >
                {item.sold ? "Result record" : "Reschedule"}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
