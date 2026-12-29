import Image from "next/image";
import Link from "next/link";
import { CountdownTimer } from "@/components/auction/countdown-timer";
import {
  ProductsTable,
  type SellerProductRow,
} from "@/components/seller/products-table";
import { requireUser } from "@/lib/auth/helpers";
import { formatINR } from "@/lib/data/mock-auctions";
import {
  SELLER_BID_TAPE,
  SELLER_NEXT_SCHEDULED,
  SELLER_RECENT_EVENTS,
  SELLER_SPOTLIGHT,
} from "@/lib/data/mock-seller";
import {
  getSellerDashboardStats,
  listMyProducts,
} from "@/services/product.service";
import { publicUrl } from "@/services/storage.service";

export default async function SellerDashboardPage() {
  const user = await requireUser();
  const [stats, products] = await Promise.all([
    getSellerDashboardStats(user.id ?? ""),
    listMyProducts(user.id ?? ""),
  ]);

  const rows: SellerProductRow[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    categoryName: p.category.name,
    condition: p.condition,
    auctionCount: p._count.auctions,
    thumbnailUrl: publicUrl(p.imagePaths[0] ?? ""),
    shortCode: `P-${p.id.slice(-3).toUpperCase()}`,
  }));

  return (
    <div className="space-y-12">
      {/* Header Row */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Consignor Desk · Selling
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            Sales desk
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/seller/auctions/new"
            className="border border-navy/25 bg-white px-4 py-2.5 font-sans text-xs font-semibold text-navy hover:border-navy/60 transition"
          >
            Schedule auction
          </Link>
          <Link
            href="/seller/products/new"
            className="bg-gold px-5 py-2.5 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
          >
            New product
          </Link>
        </div>
      </header>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4 border-y border-navy/10 py-5">
        <div>
          <p className="font-sans text-[11px] text-navy/60">Total products</p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-navy">
            {stats.totalProducts}
          </p>
        </div>
        <div>
          <p className="font-sans text-[11px] text-navy/60">Active auctions</p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-teal">
            {stats.activeAuctions}
          </p>
        </div>
        <div>
          <p className="font-sans text-[11px] text-navy/60">Scheduled auctions</p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-navy">
            {stats.scheduledAuctions}
          </p>
        </div>
        <div>
          <p className="font-sans text-[11px] text-navy/60">Completed auctions</p>
          <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-navy">
            {stats.completedAuctions}
          </p>
        </div>
      </section>

      {/* Live Spotlight + Bid Tape (Dummy preview until live bidding) */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy">
            <Image
              src={SELLER_SPOTLIGHT.image}
              alt={SELLER_SPOTLIGHT.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/55">
              {SELLER_SPOTLIGHT.lotNumber} · {SELLER_SPOTLIGHT.productCode}
            </span>
            <span className="inline-flex items-center gap-1.5 bg-teal/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-teal">
              <span className="h-1.5 w-1.5 rounded-full bg-teal" />
              LIVE
            </span>
          </div>

          <h2 className="mt-3 font-display text-2xl sm:text-3xl font-medium leading-tight text-navy">
            {SELLER_SPOTLIGHT.title}
          </h2>

          <dl className="mt-5 space-y-2.5 border-t border-navy/10 pt-4 text-xs font-sans">
            <div className="flex items-center justify-between">
              <dt className="text-navy/60">Highest bid</dt>
              <dd className="font-semibold tabular-nums text-navy">
                {formatINR(SELLER_SPOTLIGHT.highestBidPaise)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-navy/60">Time remaining</dt>
              <dd className="font-mono text-navy">
                <CountdownTimer
                  initialSeconds={SELLER_SPOTLIGHT.initialSecondsLeft}
                />
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-navy/60">Participation</dt>
              <dd className="text-navy">
                {SELLER_SPOTLIGHT.bidCount} bids · {SELLER_SPOTLIGHT.windowIst}
              </dd>
            </div>
          </dl>

          <Link
            href={`/seller/auctions/${SELLER_SPOTLIGHT.id}`}
            className="mt-6 inline-flex w-full items-center justify-center bg-navy px-5 py-2.5 font-sans text-xs font-semibold text-ivory hover:opacity-90 transition"
          >
            Monitor
          </Link>
        </div>

        <div className="lg:col-span-3 border-t border-navy/10 pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
          <div className="flex items-center justify-between border-b border-navy/10 pb-2 mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-navy/50">
            <span>Bid Tape</span>
            <span>IST</span>
          </div>
          <ul className="divide-y divide-navy/10">
            {SELLER_BID_TAPE.slice(0, 4).map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between py-2.5 text-xs font-sans"
              >
                <span className="font-mono text-[11px] text-navy/70">
                  {b.bidder}
                </span>
                <span className="font-semibold tabular-nums text-navy">
                  {formatINR(b.amountPaise)}
                </span>
                <span className="font-mono text-[10px] text-navy/50">
                  {b.timeIst}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Next Scheduled + Recent Events */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <section className="md:col-span-6">
          <div className="flex items-end justify-between border-b border-navy/15 pb-3 mb-4">
            <h2 className="font-display text-xl font-medium text-navy">
              Next scheduled lot
            </h2>
            <Link
              href="/seller/products"
              className="font-sans text-xs font-medium text-navy/70 hover:text-teal transition"
            >
              Inventory →
            </Link>
          </div>
          <Link
            href="/seller/auctions"
            className="flex items-center gap-4 border border-navy/10 bg-white p-4 hover:border-navy/30 transition"
          >
            <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-navy/5">
              <Image
                src={SELLER_NEXT_SCHEDULED.image}
                alt={SELLER_NEXT_SCHEDULED.imageAlt}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-navy/50">
                {SELLER_NEXT_SCHEDULED.lotNumber} ·{" "}
                {SELLER_NEXT_SCHEDULED.productCode} ·{" "}
                {SELLER_NEXT_SCHEDULED.windowIst}
              </p>
              <p className="truncate font-display text-base font-semibold text-navy">
                {SELLER_NEXT_SCHEDULED.title}
              </p>
              <p className="font-sans text-[11px] text-navy/60">
                Starts at {formatINR(SELLER_NEXT_SCHEDULED.startingPricePaise)}{" "}
                · Increment {formatINR(SELLER_NEXT_SCHEDULED.incrementPaise)}
              </p>
            </div>
          </Link>
        </section>

        <section id="recent-events" className="md:col-span-6 scroll-mt-24">
          <div className="flex items-end justify-between border-b border-navy/15 pb-3 mb-4">
            <h2 className="font-display text-xl font-medium text-navy">
              Recent events
            </h2>
            <Link
              href="/seller/results"
              className="font-sans text-xs font-medium text-navy/70 hover:text-teal transition"
            >
              All alerts →
            </Link>
          </div>
          <ul className="divide-y divide-navy/10 border border-navy/10 bg-white px-4">
            {SELLER_RECENT_EVENTS.map((ev) => (
              <li
                key={ev.id}
                className="flex items-center justify-between gap-4 py-3 text-xs font-sans"
              >
                <span className="text-navy/80">{ev.text}</span>
                <span className="shrink-0 font-mono text-[10px] text-navy/50">
                  {ev.timeIst}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* My Products Table (Live Prisma Data) */}
      <section>
        <div className="flex items-end justify-between border-b border-navy/15 pb-3 mb-4">
          <h2 className="font-display text-2xl font-medium text-navy">
            Your products
          </h2>
          <Link
            href="/seller/products"
            className="font-sans text-xs font-medium text-navy/70 hover:text-teal transition"
          >
            View all →
          </Link>
        </div>
        <ProductsTable products={rows} showFilters={false} />
      </section>
    </div>
  );
}
