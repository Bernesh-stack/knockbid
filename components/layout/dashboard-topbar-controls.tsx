"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BUYER_ALERTS } from "@/lib/data/mock-auctions";

interface DashboardTopbarControlsProps {
  initialMode?: "BUYING" | "SELLING";
}

export function DashboardTopbarControls({
  initialMode = "BUYING",
}: DashboardTopbarControlsProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [alertsOpen, setAlertsOpen] = useState(false);

  const isSelling =
    pathname.startsWith("/seller") ||
    (!pathname.startsWith("/dashboard") && initialMode === "SELLING");

  return (
    <div className="flex items-center gap-3">
      {/* Buying / Selling Mode Switcher */}
      <div
        role="group"
        aria-label="Account mode"
        className="inline-flex items-center rounded-md border border-ivory/10 bg-ivory/10 p-0.5"
      >
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          aria-pressed={!isSelling}
          className={`rounded-[4px] px-3 py-1 font-sans text-xs font-semibold transition cursor-pointer ${
            !isSelling
              ? "bg-gold text-navy"
              : "text-ivory/80 hover:text-ivory"
          }`}
        >
          Buying
        </button>
        <button
          type="button"
          onClick={() => router.push("/seller")}
          aria-pressed={isSelling}
          className={`rounded-[4px] px-3 py-1 font-sans text-xs font-semibold transition cursor-pointer ${
            isSelling
              ? "bg-gold text-navy"
              : "text-ivory/80 hover:text-ivory"
          }`}
        >
          Selling
        </button>
      </div>

      {/* Notification Bell with Badge */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setAlertsOpen((prev) => !prev)}
          aria-label={`Notifications (${BUYER_ALERTS.length})`}
          aria-expanded={alertsOpen}
          className="relative inline-flex h-8 w-8 items-center justify-center rounded-md border border-ivory/15 bg-ivory/5 text-ivory hover:bg-ivory/10 transition cursor-pointer"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <span className="absolute -right-1.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 font-sans text-[10px] font-bold leading-none tabular-nums text-navy">
            {BUYER_ALERTS.length}
          </span>
        </button>

        {alertsOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-72 border border-navy/15 bg-ivory text-navy shadow-lg z-50"
          >
            <div className="flex items-center justify-between border-b border-navy/10 px-4 py-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-navy/60">
                Notifications
              </span>
              <button
                type="button"
                onClick={() => setAlertsOpen(false)}
                className="font-sans text-[11px] text-navy/55 hover:text-navy cursor-pointer"
              >
                Close
              </button>
            </div>
            <ul className="divide-y divide-navy/10">
              {BUYER_ALERTS.map((alert) => (
                <li key={alert.id} className="px-4 py-3 text-xs font-sans">
                  <p className="text-navy/85">
                    {alert.message}{" "}
                    <strong className="font-semibold text-navy">
                      {alert.lot}
                    </strong>
                    {alert.detail ? ` ${alert.detail}` : ""}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-navy/50">
                    {alert.timeIst}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Subtle Divider */}
      <span
        aria-hidden="true"
        className="hidden sm:block h-5 w-px bg-ivory/15"
      />
    </div>
  );
}
