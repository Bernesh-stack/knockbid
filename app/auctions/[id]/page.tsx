import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuctionDetailSkeleton } from "@/app/auctions/[id]/loading";
import { BidHistory } from "@/components/auction/BidHistory";
import { Countdown } from "@/components/auction/Countdown";
import { ProductGallery } from "@/components/auction/ProductGallery";
import { WatchlistButton } from "@/components/auction/WatchlistButton";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { auth } from "@/lib/(auth)/auth";
import { effectiveStatus } from "@/lib/auction/status";
import { prisma } from "@/lib/db/prisma";
import { publicUrl } from "@/services/storage.service";

export const metadata: Metadata = {
  title: "Auction Lot | KNOCKBID",
  description:
    "Inspect object photographs, condition notes, seller details, current bid, and bid history.",
};

interface AuctionDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatRupees(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

function formatISTDateTime(date: Date): string {
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date) + " IST"
  );
}

function formatMemberSince(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

async function AuctionDetailContent({ params }: AuctionDetailPageProps) {
  await io();
  const [{ id }, session] = await Promise.all([params, auth()]);

  const auction = await prisma.auction.findUnique({
    where: { id },
    include: {
      product: {
        include: {
          category: true,
          seller: { select: { name: true, createdAt: true } },
        },
      },
      bids: {
        where: { status: "ACCEPTED" },
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { bidder: { select: { name: true } } },
      },
      winner: { select: { name: true } },
      result: true,
      _count: { select: { bids: true } },
    },
  });

  if (!auction) notFound();

  const watchlistEntry = session?.user?.id
    ? await prisma.watchlist.findUnique({
        where: {
          userId_auctionId: {
            userId: session.user.id,
            auctionId: auction.id,
          },
        },
        select: { id: true },
      })
    : null;
  const isSaved = Boolean(watchlistEntry);

  const now = new Date();
  const status = effectiveStatus(auction, now);
  const current = auction.currentPrice ?? auction.startingPrice;
  const minNext = current + auction.minimumIncrement;
  const lotCode = `LOT ${auction.id.slice(-3).toUpperCase()}`;
  const durationMinutes = Math.max(
    1,
    Math.round((auction.endAt.getTime() - auction.startAt.getTime()) / 60000)
  );

  const images = auction.product.imagePaths.map((p) => publicUrl(p));
  const sellerName = auction.product.seller.name?.trim() || "KNOCKBID Seller";
  const memberSince = formatMemberSince(auction.product.seller.createdAt);

  const secondsUntilStart = Math.max(
    0,
    Math.floor((auction.startAt.getTime() - now.getTime()) / 1000)
  );
  const secondsUntilEnd = Math.max(
    0,
    Math.floor((auction.endAt.getTime() - now.getTime()) / 1000)
  );

  const isLive = status === "ACTIVE";
  const isScheduled = status === "SCHEDULED";
  const isCompleted = status === "COMPLETED";
  const isCancelled = status === "CANCELLED";

  const bidCount = auction._count.bids;
  const winningAmount =
    auction.result?.winningAmount ?? (bidCount > 0 ? current : null);
  const winnerName = auction.winner?.name ?? auction.bids[0]?.bidder.name ?? null;

  return (
    <div className="mx-auto max-w-7xl px-6 md:px-12 py-10 md:py-14">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-navy/50"
      >
        <Link href="/discover" className="hover:text-navy transition">
          Discover
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/discover?category=${auction.product.category.slug}`}
          className="hover:text-navy transition"
        >
          {auction.product.category.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-navy/80">{lotCode}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column — Gallery, Product Info, Bid History */}
        <div className="lg:col-span-7 space-y-10">
          <ProductGallery images={images} title={auction.product.title} />

          {/* Info Section */}
          <section className="space-y-4 border-t border-navy/10 pt-8">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em]">
              <span className="text-teal font-semibold">
                {auction.product.category.name}
              </span>
              <span className="text-navy/25" aria-hidden="true">
                ·
              </span>
              <span className="border border-navy/15 bg-white px-2.5 py-0.5 text-navy/75">
                {auction.product.condition}
              </span>
              <span className="text-navy/25" aria-hidden="true">
                ·
              </span>
              <span className="text-navy/50">{lotCode}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
              {auction.product.title}
            </h1>

            <p className="font-sans text-sm leading-relaxed text-navy/75 whitespace-pre-line">
              {auction.product.description}
            </p>
          </section>

          {/* Bid History */}
          <div id="auction-result">
            <BidHistory bids={auction.bids} />
          </div>
        </div>

        {/* Right Column — Price Panel, Timing, Bid Action, Seller Info */}
        <aside className="lg:col-span-5">
          <div className="space-y-6 lg:sticky lg:top-20">
            {/* Price & Timing Panel */}
            <section className="bg-navy p-6 sm:p-8 text-ivory space-y-6">
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
                    isLive
                      ? "bg-gold text-navy"
                      : isScheduled
                        ? "bg-ivory/15 text-ivory"
                        : isCompleted
                          ? "bg-teal/30 text-ivory"
                          : "bg-ivory/10 text-ivory/65"
                  }`}
                >
                  {isLive && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                  {isLive
                    ? "Live"
                    : isScheduled
                      ? "Scheduled"
                      : isCompleted
                        ? "Completed"
                        : "Cancelled"}
                </span>

                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ivory/65">
                  {bidCount} {bidCount === 1 ? "bid" : "bids"}
                </span>
              </div>

              {/* Price Display */}
              <div className="border-y border-ivory/15 py-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/60">
                  {isCompleted
                    ? winningAmount !== null
                      ? "Final winning bid"
                      : "Final result"
                    : bidCount > 0
                      ? "Current highest bid"
                      : "Starting price"}
                </p>
                <p className="mt-1 font-display text-4xl font-medium tabular-nums text-gold">
                  {isCompleted && winningAmount === null
                    ? "Unsold"
                    : formatRupees(
                        isCompleted && winningAmount !== null
                          ? winningAmount
                          : current
                      )}
                </p>
                {isCompleted && winnerName && winningAmount !== null && (
                  <p className="mt-1.5 font-sans text-xs text-ivory/75">
                    Won by{" "}
                    <strong className="font-semibold text-ivory">
                      {winnerName}
                    </strong>
                  </p>
                )}
              </div>

              {/* Timing Readout */}
              <div>
                {isScheduled ? (
                  <Countdown
                    target={auction.startAt.toISOString()}
                    label="Opens in"
                    initialRemainingMs={secondsUntilStart * 1000}
                    expiredLabel="Starting now"
                    labelClassName="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/60"
                    valueClassName="mt-1 font-display text-2xl text-gold"
                    expiredClassName="text-sm font-medium text-ivory/75"
                  />
                ) : isLive ? (
                  <Countdown
                    target={auction.endAt.toISOString()}
                    label="Ends in"
                    initialRemainingMs={secondsUntilEnd * 1000}
                    expiredLabel="Ended"
                    labelClassName="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/60"
                    valueClassName="mt-1 font-display text-2xl text-gold"
                    expiredClassName="text-sm font-medium text-ivory/70"
                  />
                ) : isCompleted ? (
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/60">
                      Auction ended
                    </div>
                    <div className="text-base font-sans text-ivory/85">
                      Closed {formatISTDateTime(auction.endAt)}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/60">
                      Auction status
                    </div>
                    <div className="text-base font-sans text-ivory/70">
                      Cancelled by seller
                    </div>
                  </div>
                )}
              </div>

              {/* Pricing Breakdown */}
              <dl className="grid grid-cols-2 gap-4 border-t border-ivory/15 pt-5 text-xs">
                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-ivory/55">
                    Minimum increment
                  </dt>
                  <dd className="mt-1 font-sans text-sm font-semibold tabular-nums text-ivory">
                    {formatRupees(auction.minimumIncrement)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-ivory/55">
                    Next valid bid
                  </dt>
                  <dd className="mt-1 font-sans text-sm font-semibold tabular-nums text-ivory">
                    {isCompleted || isCancelled ? "—" : formatRupees(minNext)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-ivory/55">
                    Starts
                  </dt>
                  <dd className="mt-1 font-mono text-[11px] text-ivory/80">
                    {formatISTDateTime(auction.startAt)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-ivory/55">
                    Ends ({durationMinutes} min)
                  </dt>
                  <dd className="mt-1 font-mono text-[11px] text-ivory/80">
                    {formatISTDateTime(auction.endAt)}
                  </dd>
                </div>
              </dl>

              {/* Primary Action (Bid placeholder on Day 6 / View result when ended) */}
              <div className="space-y-2.5 pt-2">
                {isCompleted ? (
                  <Link
                    href="#auction-result"
                    className="block w-full bg-teal px-6 py-3 text-center font-sans text-xs font-semibold text-ivory hover:opacity-90 transition"
                  >
                    View result
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="w-full bg-gold px-6 py-3 font-sans text-xs font-semibold text-navy opacity-65 cursor-not-allowed"
                  >
                    {isLive
                      ? `Place bid · ${formatRupees(minNext)}`
                      : isScheduled
                        ? "Bidding opens when live"
                        : "Auction cancelled"}
                  </button>
                )}

                {session?.user?.id ? (
                  <WatchlistButton
                    auctionId={auction.id}
                    initialSaved={isSaved}
                  />
                ) : (
                  <Link
                    href="/login"
                    className="block w-full border border-ivory/25 px-4 py-2.5 text-center font-sans text-xs font-medium text-ivory/85 hover:border-ivory hover:text-ivory transition"
                  >
                    Sign in to save to watchlist
                  </Link>
                )}

                <p className="text-center font-sans text-[11px] text-ivory/55">
                  {isLive
                    ? "Live bidding will be enabled in Day 7."
                    : isScheduled
                      ? "Real-time bidding opens automatically at the start time."
                      : isCompleted
                        ? "Final winning record is shown above and in bid history."
                        : "This auction is no longer accepting bids."}
                </p>
              </div>
            </section>

            {/* Seller Block */}
            <section className="border border-navy/15 bg-white p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-navy/50 mb-4">
                Seller
              </p>
              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold font-sans text-xs font-bold text-navy">
                  {getInitials(sellerName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-medium text-navy">
                    {sellerName}
                  </p>
                  <p className="font-sans text-xs text-navy/60">
                    Member since {memberSince}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function AuctionDetailPage({ params }: AuctionDetailPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-navy">
      <SiteHeader showDiscover />

      <main className="flex-1">
        <Suspense fallback={<AuctionDetailSkeleton />}>
          <AuctionDetailContent params={params} />
        </Suspense>
      </main>

      <SiteFooter variant="discover" />
    </div>
  );
}
