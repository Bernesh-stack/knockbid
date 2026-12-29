"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { AuctionStatus } from "@prisma/client";
import { CountdownTimer } from "@/components/auction/countdown-timer";
import { CancelAuctionButton } from "@/components/seller/cancel-auction-button";
import { ToastBanner } from "@/components/ui/toast-banner";
import { formatINR } from "@/lib/data/mock-auctions";

export interface SellerAuctionRow {
  id: string;
  lotCode: string;
  title: string;
  thumbnailUrl: string;
  status: AuctionStatus;
  windowIst: string;
  durationLabel: string;
  startingPricePaise: number;
  currentPricePaise: number | null;
  highestBidPaise: number | null;
  bidCount: number;
  remainingSeconds: number;
  canCancel: boolean;
}

interface ManageAuctionsViewProps {
  auctions: SellerAuctionRow[];
  counts: {
    all: number;
    SCHEDULED: number;
    ACTIVE: number;
    COMPLETED: number;
    CANCELLED: number;
  };
  todayLabel: string;
  initialToast?: string | null;
}

type TabFilter = "ALL" | AuctionStatus;

const TABS: { key: TabFilter; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "ACTIVE", label: "Active" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

// Brand status tokens: Auction Gold for Active/Live, Muted Teal for Completed, muted grey for Cancelled
const STATUS_STYLE: Record<AuctionStatus, string> = {
  ACTIVE: "bg-gold/30 text-navy font-semibold",
  SCHEDULED: "bg-navy/[0.06] text-navy/80",
  COMPLETED: "bg-teal/15 text-teal",
  CANCELLED: "bg-navy/[0.06] text-navy/45",
};

const STATUS_LABEL: Record<AuctionStatus, string> = {
  ACTIVE: "Active",
  SCHEDULED: "Scheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function ManageAuctionsView({
  auctions,
  counts,
  todayLabel,
  initialToast = null,
}: ManageAuctionsViewProps) {
  const [tab, setTab] = useState<TabFilter>("ALL");
  const [query, setQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(initialToast);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auctions.filter((a) => {
      if (tab !== "ALL" && a.status !== tab) return false;
      if (q && !`${a.lotCode} ${a.title}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [auctions, tab, query]);

  if (auctions.length === 0) {
    return (
      <>
        <ToastBanner message={toastMessage} />
        <div className="border border-dashed border-navy/20 bg-white/70 px-6 py-16 text-center">
          <p className="font-display text-2xl text-navy">
            No auctions yet — create one from a product
          </p>
          <p className="mt-2 font-sans text-xs text-navy/65">
            Select any eligible product and schedule a 5–10 minute live auction
            window in IST.
          </p>
          <Link
            href="/seller/auctions/new"
            className="mt-6 inline-block bg-gold px-6 py-2.5 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
          >
            Schedule an auction
          </Link>
        </div>
      </>
    );
  }

  return (
    <div className="space-y-6">
      <ToastBanner message={toastMessage} />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Auction status tabs"
          className="inline-flex flex-wrap border border-navy/15 bg-white p-0.5"
        >
          {TABS.map((t) => {
            const active = tab === t.key;
            const count = t.key === "ALL" ? counts.all : counts[t.key];
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                aria-pressed={active}
                className={`px-3 py-1.5 font-sans text-xs font-medium transition cursor-pointer ${
                  active ? "bg-navy text-ivory" : "text-navy/70 hover:text-navy"
                }`}
              >
                {t.label}
                {count > 0 && (
                  <span
                    className={`ml-1.5 font-mono text-[10px] tabular-nums ${
                      active ? "text-gold" : "text-navy/45"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lot..."
            aria-label="Search lots"
            className="w-52 border border-navy/15 bg-white px-3.5 py-2 font-sans text-xs text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none"
          />
          <span className="hidden sm:inline-block border border-navy/15 bg-white px-3 py-2 font-sans text-xs font-medium text-navy/75">
            {todayLabel}
          </span>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="border border-navy/10 bg-white/70 px-6 py-12 text-center">
          <p className="font-display text-xl text-navy">
            No {tab !== "ALL" ? STATUS_LABEL[tab].toLowerCase() : ""} auctions
            match
          </p>
          <button
            type="button"
            onClick={() => {
              setTab("ALL");
              setQuery("");
            }}
            className="mt-4 font-sans text-xs font-semibold text-teal underline underline-offset-4 cursor-pointer"
          >
            Show all auctions
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto border-t border-navy/15">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-navy/10 font-mono text-[10px] uppercase tracking-[0.16em] text-navy/50">
                <th className="py-3 pr-4 font-normal">Lot</th>
                <th className="py-3 px-4 font-normal">IST Window &amp; Duration</th>
                <th className="py-3 px-4 font-normal">Current / Highest</th>
                <th className="py-3 px-4 font-normal">Remaining</th>
                <th className="py-3 px-4 font-normal">Bids</th>
                <th className="py-3 pl-4 text-right font-normal">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10">
              {filtered.map((lot) => (
                <tr key={lot.id} className="hover:bg-navy/[0.02] transition">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={lot.thumbnailUrl}
                        alt={lot.title}
                        className="h-12 w-16 shrink-0 object-cover bg-navy/5"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                            {lot.lotCode}
                          </span>
                          <span
                            className={`px-2 py-0.5 font-sans text-[10px] font-semibold ${STATUS_STYLE[lot.status]}`}
                          >
                            {STATUS_LABEL[lot.status]}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate font-display text-base font-medium text-navy">
                          {lot.title}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4 font-mono text-xs text-navy/70 whitespace-nowrap">
                    {lot.windowIst} · {lot.durationLabel}
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    {lot.status === "CANCELLED" ? (
                      <span className="font-sans text-xs text-navy/45">—</span>
                    ) : lot.highestBidPaise !== null ? (
                      <div>
                        <p className="font-sans text-xs font-semibold tabular-nums text-navy">
                          {formatINR(lot.highestBidPaise)}
                        </p>
                        <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-teal">
                          Highest bid
                        </p>
                      </div>
                    ) : (
                      <span className="font-sans text-xs tabular-nums text-navy/75">
                        Starts {formatINR(lot.startingPricePaise)}
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-4 font-mono text-xs text-navy/70 whitespace-nowrap">
                    {lot.status === "ACTIVE" ? (
                      <CountdownTimer initialSeconds={lot.remainingSeconds} />
                    ) : lot.status === "SCHEDULED" ? (
                      <span className="text-navy/55">Not started</span>
                    ) : (
                      <span className="text-navy/40">00:00</span>
                    )}
                  </td>

                  <td className="py-4 px-4 font-mono text-xs tabular-nums text-navy/75">
                    {lot.bidCount}
                  </td>

                  <td className="py-4 pl-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-3.5">
                      {lot.status === "ACTIVE" && (
                        <Link
                          href={`/seller/auctions/${lot.id}`}
                          className="inline-block bg-navy px-4 py-1.5 font-sans text-xs font-semibold text-ivory hover:opacity-90 transition"
                        >
                          Monitor
                        </Link>
                      )}

                      {lot.status === "COMPLETED" && (
                        <Link
                          href={`/seller/auctions/${lot.id}`}
                          className="font-sans text-xs font-semibold text-navy underline underline-offset-4 hover:text-teal transition"
                        >
                          View result
                        </Link>
                      )}

                      {(lot.status === "SCHEDULED" ||
                        lot.status === "CANCELLED") && (
                        <Link
                          href={`/seller/auctions/${lot.id}`}
                          className="font-sans text-xs font-medium text-navy/75 hover:text-navy transition"
                        >
                          View
                        </Link>
                      )}

                      {lot.canCancel && (
                        <CancelAuctionButton
                          auctionId={lot.id}
                          productTitle={lot.title}
                          onCancelled={(msg) => setToastMessage(msg)}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
