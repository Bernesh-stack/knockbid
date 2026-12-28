import Image from "next/image";
import Link from "next/link";
import { CountdownTimer } from "@/components/auction/countdown-timer";
import { requireUser } from "@/lib/auth/helpers";
import { formatINR } from "@/lib/data/mock-auctions";
import { SELLER_BID_TAPE, SELLER_SPOTLIGHT } from "@/lib/data/mock-seller";

export default async function AuctionMonitorPage() {
  await requireUser();

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Owner Monitor · No Live Edits
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            Lot 038 / Thorens TD-160
          </h1>
        </div>

        <Link
          href="/discover"
          className="border border-navy/25 bg-white px-4 py-2 font-sans text-xs font-semibold text-navy hover:border-navy/60 transition"
        >
          View public listing ↗
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left photo + configuration */}
        <div className="space-y-8 lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy">
            <Image
              src={SELLER_SPOTLIGHT.image}
              alt={SELLER_SPOTLIGHT.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>

          <section>
            <h2 className="font-display text-2xl font-medium text-navy mb-4">
              Sale configuration
            </h2>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-navy/15 pt-4 text-xs font-sans">
              <div className="flex items-center justify-between border-b border-navy/10 pb-2.5">
                <dt className="text-navy/60">Sale window</dt>
                <dd className="font-mono text-navy">{SELLER_SPOTLIGHT.windowIst}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-navy/10 pb-2.5">
                <dt className="text-navy/60">Duration</dt>
                <dd className="font-semibold text-navy">{SELLER_SPOTLIGHT.durationLabel}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-navy/10 pb-2.5">
                <dt className="text-navy/60">Starts</dt>
                <dd className="font-semibold tabular-nums text-navy">
                  {formatINR(SELLER_SPOTLIGHT.startsAtPaise)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-navy/10 pb-2.5">
                <dt className="text-navy/60">Increment</dt>
                <dd className="font-semibold tabular-nums text-navy">
                  {formatINR(SELLER_SPOTLIGHT.incrementPaise)}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Right live panel + full bid tape */}
        <div className="space-y-8 lg:col-span-6">
          <section className="bg-navy text-ivory p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 bg-teal/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory">
                <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                LIVE
              </span>
              <span className="font-mono text-[11px] text-ivory/75">
                {SELLER_SPOTLIGHT.bidCount} bids · {SELLER_SPOTLIGHT.bidderCount} bidders
              </span>
            </div>

            <div className="mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/55">
                  Current Highest
                </p>
                <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-gold">
                  {formatINR(SELLER_SPOTLIGHT.highestBidPaise)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/55">
                  Remaining
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold text-ivory">
                  <CountdownTimer
                    initialSeconds={SELLER_SPOTLIGHT.initialSecondsLeft}
                  />
                </p>
              </div>
            </div>

            <p className="mt-5 border-t border-ivory/15 pt-4 font-sans text-xs text-ivory/70">
              Owner monitoring view. Bidding and configuration edits are
              disabled while the sale is live.
            </p>
          </section>

          <section>
            <div className="flex items-end justify-between border-b border-navy/15 pb-3 mb-2">
              <h2 className="font-display text-2xl font-medium text-navy">
                Chronological bid tape
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-navy/50">
                IST
              </span>
            </div>

            <ul className="divide-y divide-navy/10">
              {SELLER_BID_TAPE.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between py-3 text-xs font-sans"
                >
                  <span className="font-mono text-navy/75">
                    {b.bidder} ({b.city})
                  </span>
                  <span className="font-semibold tabular-nums text-navy">
                    {formatINR(b.amountPaise)}
                  </span>
                  <span className="font-mono text-[10px] text-navy/50">
                    {b.timeIst} IST
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center justify-between border-t border-navy/10 pt-4 font-sans text-xs">
              <span className="text-navy/60">
                Final winner &amp; closing record available at close.
              </span>
              <Link
                href="/seller/results"
                className="font-semibold text-navy underline underline-offset-4 hover:text-teal"
              >
                View in Results →
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
