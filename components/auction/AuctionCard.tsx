import type { AuctionStatus } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { CountdownTimer } from "@/components/auction/countdown-timer";
import { effectiveStatus } from "@/lib/auction/status";
import { publicUrl } from "@/services/storage.service";

export interface AuctionCardData {
  id: string;
  startingPrice: number;
  currentPrice: number | null;
  startAt: Date | string;
  endAt: Date | string;
  status: AuctionStatus | string;
  product: {
    title: string;
    condition?: string;
    imagePaths: string[];
    category: {
      name: string;
    };
  };
  _count: {
    bids: number;
  };
}

interface AuctionCardProps {
  auction: AuctionCardData;
}

function formatISTShort(date: Date): string {
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date) + " IST"
  );
}

export function AuctionCard({ auction }: AuctionCardProps) {
  const now = new Date();
  const startAt = new Date(auction.startAt);
  const endAt = new Date(auction.endAt);
  const status = effectiveStatus(
    { status: auction.status, startAt, endAt },
    now
  );

  const isLive = status === "ACTIVE";
  const isUpcoming = status === "SCHEDULED";
  const isCancelled = status === "CANCELLED";

  const pricePaise = auction.currentPrice ?? auction.startingPrice;
  const priceRupees = pricePaise / 100;
  const bidCount = auction._count.bids;
  const image = auction.product.imagePaths?.[0];
  const remainingSeconds = Math.max(
    0,
    Math.floor((endAt.getTime() - now.getTime()) / 1000)
  );
  const lotCode = `LOT ${auction.id.slice(-3).toUpperCase()}`;

  const badgeLabel = isLive
    ? "Live"
    : isUpcoming
      ? "Upcoming"
      : isCancelled
        ? "Cancelled"
        : "Ended";

  const badgeClasses = isLive
    ? "bg-gold text-navy"
    : isUpcoming
      ? "bg-ivory/95 text-navy"
      : isCancelled
        ? "bg-navy/60 text-ivory/90"
        : "bg-navy/85 text-ivory";

  const priceLabel = isLive
    ? bidCount > 0
      ? "Current bid"
      : "Starting at"
    : isUpcoming
      ? "Starts at"
      : isCancelled
        ? "Cancelled"
        : bidCount > 0
          ? "Final bid"
          : "Closed unsold";

  return (
    <Link
      href={`/auctions/${auction.id}`}
      className="group flex flex-col overflow-hidden bg-ivory"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy/10">
        {image ? (
          <Image
            src={publicUrl(image)}
            alt={auction.product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-mono text-[10px] uppercase tracking-[0.14em] text-navy/40">
            No photo
          </div>
        )}

        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] ${badgeClasses}`}
        >
          {isLive && (
            <span
              className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse"
              aria-hidden="true"
            />
          )}
          {badgeLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-navy/55">
          <span>{lotCode}</span>
          {isLive ? (
            <span className="font-medium text-teal">
              <CountdownTimer initialSeconds={remainingSeconds} />
            </span>
          ) : isUpcoming ? (
            <span className="truncate text-navy/60">
              {formatISTShort(startAt)}
            </span>
          ) : (
            <span className="truncate text-navy/50">
              {isCancelled ? "Cancelled" : `Ended ${formatISTShort(endAt)}`}
            </span>
          )}
        </div>

        <span className="mt-1.5 font-mono text-[10px] uppercase tracking-wide text-teal">
          {auction.product.category.name}
        </span>

        <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-navy transition group-hover:text-teal line-clamp-2">
          {auction.product.title}
        </h3>

        <div className="mt-auto flex items-end justify-between gap-2 border-b border-navy/15 pb-3 pt-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-navy/50">
              {priceLabel}
            </p>
            <span className="font-sans text-sm font-semibold tabular-nums text-navy">
              ₹{priceRupees.toLocaleString("en-IN")}
            </span>
          </div>
          <span className="font-mono text-[10px] tabular-nums text-navy/60">
            {bidCount} {bidCount === 1 ? "bid" : "bids"}
          </span>
        </div>
      </div>
    </Link>
  );
}
