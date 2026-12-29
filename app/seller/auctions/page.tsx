import Link from "next/link";
import {
  ManageAuctionsView,
  type SellerAuctionRow,
} from "@/components/seller/manage-auctions-view";
import { canCancelAuction, effectiveStatus } from "@/lib/auction/status";
import { requireUser } from "@/lib/auth/helpers";
import { listSellerAuctions } from "@/services/auction.service";
import { publicUrl } from "@/services/storage.service";

interface ManageAuctionsPageProps {
  searchParams: Promise<{ toast?: string | string[] }>;
}

const TOAST_MESSAGES: Record<string, string> = {
  scheduled: "Auction published and added to your run sheet.",
  cancelled: "Auction cancelled.",
};

function formatTimeIST(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function formatDateIST(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
}

export default async function ManageAuctionsPage({
  searchParams,
}: ManageAuctionsPageProps) {
  const user = await requireUser();
  const params = await searchParams;
  const toastKey = Array.isArray(params.toast) ? params.toast[0] : params.toast;
  const initialToast = toastKey ? (TOAST_MESSAGES[toastKey] ?? null) : null;

  const auctions = await listSellerAuctions(user.id ?? "");
  const now = new Date();

  const rows: SellerAuctionRow[] = auctions.map((a) => {
    const status = effectiveStatus(a, now);
    const durationMin = Math.max(
      1,
      Math.round((a.endAt.getTime() - a.startAt.getTime()) / 60000)
    );
    const remainingSeconds = Math.max(
      0,
      Math.floor((a.endAt.getTime() - now.getTime()) / 1000)
    );
    const bidCount = a._count.bids;

    return {
      id: a.id,
      lotCode: `LOT ${a.id.slice(-3).toUpperCase()}`,
      title: a.product.title,
      thumbnailUrl: publicUrl(a.product.imagePaths[0] ?? ""),
      status,
      windowIst: `${formatTimeIST(a.startAt)}–${formatTimeIST(a.endAt)} IST`,
      durationLabel: `${durationMin} min`,
      startingPricePaise: a.startingPrice,
      currentPricePaise: a.currentPrice,
      highestBidPaise: a.bids[0]?.amount ?? null,
      bidCount,
      remainingSeconds,
      canCancel: canCancelAuction(status, bidCount),
    };
  });

  const byStatus = {
    scheduled: rows.filter((a) => a.status === "SCHEDULED"),
    active: rows.filter((a) => a.status === "ACTIVE"),
    completed: rows.filter((a) => a.status === "COMPLETED"),
    cancelled: rows.filter((a) => a.status === "CANCELLED"),
  };

  const todayShort = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
  }).format(now);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Daily Run Sheet · {formatDateIST(now)}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            Manage auctions
          </h1>
        </div>

        <Link
          href="/seller/auctions/new"
          className="bg-gold px-5 py-2.5 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
        >
          Schedule an auction
        </Link>
      </header>

      <ManageAuctionsView
        auctions={rows}
        counts={{
          all: rows.length,
          SCHEDULED: byStatus.scheduled.length,
          ACTIVE: byStatus.active.length,
          COMPLETED: byStatus.completed.length,
          CANCELLED: byStatus.cancelled.length,
        }}
        todayLabel={`Today (${todayShort})`}
        initialToast={initialToast}
      />
    </div>
  );
}
