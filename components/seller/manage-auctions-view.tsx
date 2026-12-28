"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  SELLER_MANAGED_AUCTIONS,
  type ManagedAuctionStatus,
} from "@/lib/data/mock-seller";

type TabFilter = "All" | ManagedAuctionStatus;

const TABS: TabFilter[] = ["All", "Scheduled", "Active", "Completed", "Cancelled"];

const STATUS_STYLE: Record<ManagedAuctionStatus, string> = {
  Active: "bg-teal/15 text-teal",
  Scheduled: "bg-gold/25 text-navy",
  Completed: "bg-navy/[0.08] text-navy/75",
  Cancelled: "bg-navy/[0.06] text-navy/50",
};

export function ManageAuctionsView() {
  const [tab, setTab] = useState<TabFilter>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SELLER_MANAGED_AUCTIONS.filter((a) => {
      if (tab !== "All" && a.status !== tab) return false;
      if (q && !`${a.lotNumber} ${a.title}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [tab, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Auction status tabs"
          className="inline-flex flex-wrap border border-navy/15 bg-white p-0.5"
        >
          {TABS.map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                aria-pressed={active}
                className={`px-3 py-1.5 font-sans text-xs font-medium transition cursor-pointer ${
                  active ? "bg-navy text-ivory" : "text-navy/70 hover:text-navy"
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search lot..."
          aria-label="Search lots"
          className="w-52 border border-navy/15 bg-white px-3.5 py-2 font-sans text-xs text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none"
        />
      </div>

      <div className="overflow-x-auto border-t border-navy/15">
        <table className="w-full min-w-[700px] border-collapse text-left">
          <thead>
            <tr className="border-b border-navy/10 font-mono text-[10px] uppercase tracking-[0.16em] text-navy/50">
              <th className="py-3 pr-4 font-normal">Lot</th>
              <th className="py-3 px-4 font-normal">IST Window &amp; Duration</th>
              <th className="py-3 px-4 font-normal">Current / Final</th>
              <th className="py-3 px-4 font-normal">Bids</th>
              <th className="py-3 pl-4 text-right font-normal">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10">
            {filtered.map((lot) => (
              <tr key={lot.id} className="hover:bg-navy/[0.02] transition">
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-4">
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden bg-navy/5">
                      <Image
                        src={lot.image}
                        alt={lot.imageAlt}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                          {lot.lotNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 font-sans text-[10px] font-semibold ${STATUS_STYLE[lot.status]}`}
                        >
                          {lot.status}
                        </span>
                      </div>
                      <p className="mt-0.5 font-display text-base font-medium text-navy">
                        {lot.title}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 font-mono text-xs text-navy/70">
                  {lot.windowIst} · {lot.duration}
                </td>
                <td className="py-4 px-4 font-sans text-xs font-semibold tabular-nums text-navy">
                  {lot.priceLabel}
                </td>
                <td className="py-4 px-4 font-mono text-xs tabular-nums text-navy/75">
                  {lot.bids}
                </td>
                <td className="py-4 pl-4 text-right">
                  {lot.status === "Active" ? (
                    <Link
                      href={`/seller/auctions/${lot.id}`}
                      className="inline-block bg-navy px-4 py-1.5 font-sans text-xs font-semibold text-ivory hover:opacity-90 transition"
                    >
                      Monitor
                    </Link>
                  ) : lot.status === "Completed" ? (
                    <Link
                      href="/seller/results"
                      className="font-sans text-xs font-semibold text-navy underline underline-offset-4 hover:text-teal"
                    >
                      View result
                    </Link>
                  ) : (
                    <Link
                      href={`/seller/auctions/${lot.id}`}
                      className="font-sans text-xs font-medium text-navy/75 hover:text-navy"
                    >
                      View
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
