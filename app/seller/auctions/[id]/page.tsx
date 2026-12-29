import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CountdownTimer } from "@/components/auction/countdown-timer";
import { CancelAuctionButton } from "@/components/seller/cancel-auction-button";
import { canCancelAuction, effectiveStatus } from "@/lib/auction/status";
import { requireUser } from "@/lib/auth/helpers";
import { formatINR } from "@/lib/data/mock-auctions";
import { SELLER_BID_TAPE, SELLER_SPOTLIGHT } from "@/lib/data/mock-seller";
import { getOwnedAuction } from "@/services/auction.service";
import { publicUrl } from "@/services/storage.service";

interface AuctionMonitorPageProps {
  params: Promise<{ id: string }>;
}

function maskBidder(name: string | null, email: string): string {
  const source = (name || email.split("@")[0] || "Bidder").trim();
  if (source.length <= 2) return `${source[0]}***`;
  return `${source[0]}***${source[source.length - 1]}`;
}

function formatTimeIST(date: Date, withSeconds = false): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    ...(withSeconds ? { second: "2-digit" } : {}),
    hour12: false,
  }).format(date);
}

export default async function AuctionMonitorPage({
  params,
}: AuctionMonitorPageProps) {
  const user = await requireUser();
  const { id } = await params;

  // Keep dummy showcase accessible when clicked from the Seller Desk spotlight
  if (id === SELLER_SPOTLIGHT.id) {
    return (
      <div className="space-y-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
              Owner Monitor · Preview Sample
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

          <div className="space-y-8 lg:col-span-6">
            <section className="bg-navy text-ivory p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 bg-gold px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-navy">
                  <span className="h-1.5 w-1.5 rounded-full bg-navy" />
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
            </section>
          </div>
        </div>
      </div>
    );
  }

  let auction;
  try {
    auction = await getOwnedAuction(id, user.id ?? "");
  } catch (error) {
    if (error instanceof Error && error.message === "Forbidden") {
      return (
        <div className="border border-rose-800/30 bg-rose-900/5 p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rose-800">
            Access Denied
          </p>
          <h1 className="mt-2 font-display text-2xl text-navy">
            You do not own this auction
          </h1>
          <Link
            href="/seller/auctions"
            className="mt-5 inline-block bg-navy px-4 py-2 font-sans text-xs font-semibold text-ivory"
          >
            Back to Manage auctions
          </Link>
        </div>
      );
    }
    notFound();
  }

  const now = new Date();
  const status = effectiveStatus(auction, now);
  const bidCount = auction._count.bids;
  const uniqueBidders = new Set(auction.bids.map((b) => b.bidderId)).size;
  const highestBidPaise =
    auction.bids[0]?.amount ?? auction.currentPrice ?? auction.startingPrice;
  const durationMin = Math.max(
    1,
    Math.round((auction.endAt.getTime() - auction.startAt.getTime()) / 60000)
  );
  const remainingSeconds = Math.max(
    0,
    Math.floor((auction.endAt.getTime() - now.getTime()) / 1000)
  );
  const canCancel = canCancelAuction(status, bidCount);
  const lotCode = `LOT ${auction.id.slice(-3).toUpperCase()}`;

  const badgeStyle =
    status === "ACTIVE"
      ? "bg-gold text-navy"
      : status === "COMPLETED"
        ? "bg-teal text-ivory"
        : status === "CANCELLED"
          ? "bg-ivory/20 text-ivory/75"
          : "bg-ivory/15 text-ivory";

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Owner Monitor · No Live Edits
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            {lotCode} / {auction.product.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {canCancel && (
            <CancelAuctionButton
              auctionId={auction.id}
              productTitle={auction.product.title}
              variant="button"
              label="Cancel auction"
            />
          )}
          <Link
            href="/seller/auctions"
            className="border border-navy/25 bg-white px-4 py-2 font-sans text-xs font-semibold text-navy hover:border-navy/60 transition"
          >
            Back to run sheet
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={publicUrl(auction.product.imagePaths[0] ?? "")}
              alt={auction.product.title}
              className="h-full w-full object-cover"
            />
          </div>

          <section>
            <h2 className="font-display text-2xl font-medium text-navy mb-4">
              Sale configuration
            </h2>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-navy/15 pt-4 text-xs font-sans">
              <div className="flex items-center justify-between border-b border-navy/10 pb-2.5">
                <dt className="text-navy/60">Sale window</dt>
                <dd className="font-mono text-navy">
                  {formatTimeIST(auction.startAt)}–{formatTimeIST(auction.endAt)} IST
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-navy/10 pb-2.5">
                <dt className="text-navy/60">Duration</dt>
                <dd className="font-semibold text-navy">{durationMin} min</dd>
              </div>
              <div className="flex items-center justify-between border-b border-navy/10 pb-2.5">
                <dt className="text-navy/60">Starts</dt>
                <dd className="font-semibold tabular-nums text-navy">
                  {formatINR(auction.startingPrice)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-navy/10 pb-2.5">
                <dt className="text-navy/60">Increment</dt>
                <dd className="font-semibold tabular-nums text-navy">
                  {formatINR(auction.minimumIncrement)}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="space-y-8 lg:col-span-6">
          <section className="bg-navy text-ivory p-6">
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${badgeStyle}`}
              >
                {status}
              </span>
              <span className="font-mono text-[11px] text-ivory/75">
                {bidCount} {bidCount === 1 ? "bid" : "bids"} · {uniqueBidders}{" "}
                {uniqueBidders === 1 ? "bidder" : "bidders"}
              </span>
            </div>

            <div className="mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/55">
                  {bidCount > 0 ? "Current Highest" : "Starting Price"}
                </p>
                <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-gold">
                  {formatINR(highestBidPaise)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/55">
                  Remaining
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold text-ivory">
                  {status === "ACTIVE" ? (
                    <CountdownTimer initialSeconds={remainingSeconds} />
                  ) : (
                    "00:00"
                  )}
                </p>
              </div>
            </div>

            <p className="mt-5 border-t border-ivory/15 pt-4 font-sans text-xs text-ivory/70">
              {status === "SCHEDULED"
                ? "Scheduled and awaiting start time. You may cancel before bidding begins."
                : status === "ACTIVE"
                  ? "Owner monitoring view. Bidding and configuration edits are disabled while the sale is live."
                  : status === "COMPLETED"
                    ? "Auction closed. Final result is recorded."
                    : "This auction has been cancelled."}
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

            {auction.bids.length === 0 ? (
              <p className="py-8 font-sans text-xs text-navy/55">
                No bids placed yet.
              </p>
            ) : (
              <ul className="divide-y divide-navy/10">
                {auction.bids.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center justify-between py-3 text-xs font-sans"
                  >
                    <span className="font-mono text-navy/75">
                      {maskBidder(b.bidder.name, b.bidder.email)}
                    </span>
                    <span className="font-semibold tabular-nums text-navy">
                      {formatINR(b.amount)}
                    </span>
                    <span className="font-mono text-[10px] text-navy/50">
                      {formatTimeIST(b.createdAt, true)} IST
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
