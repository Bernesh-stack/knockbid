"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CountdownTimer } from "@/components/auction/countdown-timer";
import {
  BUYER_ACTIVE_BIDS,
  BUYER_ALERTS,
  BUYER_RECENTLY_VIEWED,
  BUYER_RECENT_WIN,
  BUYER_SPOTLIGHT,
  BUYER_WATCHLIST_ENDING,
  formatINR,
} from "@/lib/data/mock-auctions";

type SidebarTab =
  | "overview"
  | "my-bids"
  | "watchlist"
  | "won-auctions"
  | "bid-history"
  | "notifications"
  | "profile"
  | "settings";

interface BuyerDashboardProps {
  firstName: string;
  fullName: string;
  email: string;
}

const PRIMARY_NAV: { id: SidebarTab; label: string; badge?: number }[] = [
  { id: "overview", label: "Overview" },
  { id: "my-bids", label: "My bids" },
  { id: "watchlist", label: "Watchlist" },
  { id: "won-auctions", label: "Won auctions" },
  { id: "bid-history", label: "Bid history" },
  { id: "notifications", label: "Notifications", badge: BUYER_ALERTS.length },
];

const SECONDARY_NAV: { id: SidebarTab; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
];

export function BuyerDashboard({
  firstName,
  fullName,
  email,
}: BuyerDashboardProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>("overview");

  const handleNavClick = (tab: SidebarTab) => {
    setActiveTab(tab);
    if (tab === "overview") return;
    const sectionMap: Partial<Record<SidebarTab, string>> = {
      "my-bids": "active-bids",
      watchlist: "watchlist-section",
      "won-auctions": "recent-win-section",
      notifications: "alerts-section",
    };
    const targetId = sectionMap[tab];
    if (targetId) {
      const el = document.getElementById(targetId);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* Left Sidebar — fixed below sticky h-14 header */}
      <aside className="sticky top-14 z-30 w-full shrink-0 border-b border-navy/10 bg-[#FAF6F0] lg:w-56 lg:self-start lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <nav
          aria-label="Buyer dashboard navigation"
          className="flex gap-1 overflow-x-auto px-4 py-3 lg:flex-col lg:gap-0.5 lg:px-0 lg:py-8"
        >
          {PRIMARY_NAV.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative flex shrink-0 items-center justify-between gap-3 px-4 py-2.5 text-left font-sans text-xs transition cursor-pointer lg:px-6 ${
                  isActive
                    ? "bg-navy/[0.04] font-semibold text-navy"
                    : "text-navy/65 hover:bg-navy/[0.03] hover:text-navy"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1 bottom-1 w-0.5 bg-teal"
                  />
                )}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="font-mono text-[10px] font-semibold tabular-nums text-navy">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div
            aria-hidden="true"
            className="hidden lg:block my-4 mx-6 border-t border-navy/10"
          />

          {SECONDARY_NAV.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative flex shrink-0 items-center px-4 py-2.5 text-left font-sans text-xs transition cursor-pointer lg:px-6 ${
                  isActive
                    ? "bg-navy/[0.04] font-semibold text-navy"
                    : "text-navy/65 hover:bg-navy/[0.03] hover:text-navy"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1 bottom-1 w-0.5 bg-teal"
                  />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-ivory px-6 py-10 md:px-10 lg:px-14 lg:py-12">
        <div className="mx-auto max-w-5xl space-y-12">
          {/* Header Greeting */}
          <header>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
              Collector Ledger · Buying
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
              Good evening, {firstName}.
            </h1>
          </header>

          {/* Conditional Profile / Settings / Bid History helper card */}
          {activeTab === "profile" && (
            <section className="border border-navy/15 bg-white p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-teal mb-2">
                Account Profile
              </p>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-sm font-sans mt-3">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-navy/50">
                    Name
                  </dt>
                  <dd className="mt-1 font-medium text-navy">{fullName}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-navy/50">
                    Email
                  </dt>
                  <dd className="mt-1 font-medium text-navy">{email}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-navy/50">
                    Role
                  </dt>
                  <dd className="mt-1 font-medium text-navy">Buyer</dd>
                </div>
              </dl>
            </section>
          )}

          {activeTab === "settings" && (
            <section className="border border-navy/15 bg-white p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-teal mb-2">
                Notification Preferences
              </p>
              <p className="font-sans text-xs text-navy/70">
                Outbid alerts and auction result notifications will be
                configurable here once live bidding is connected.
              </p>
            </section>
          )}

          {/* Featured Outbid Spotlight */}
          <section className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy">
                <Image
                  src={BUYER_SPOTLIGHT.image}
                  alt={BUYER_SPOTLIGHT.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 55vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-navy/55">
                  {BUYER_SPOTLIGHT.lotNumber} · {BUYER_SPOTLIGHT.category}
                </span>
                <span className="bg-rose-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-rose-800">
                  {BUYER_SPOTLIGHT.status}
                </span>
              </div>

              <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-navy">
                {BUYER_SPOTLIGHT.title}
              </h2>

              <p className="mt-3 font-sans text-xs leading-relaxed text-navy/65">
                {BUYER_SPOTLIGHT.summary}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-navy/15 pt-4">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-navy/45">
                    Your Bid
                  </p>
                  <p className="mt-1 font-sans text-sm font-semibold tabular-nums text-navy">
                    {formatINR(BUYER_SPOTLIGHT.yourBidPaise)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-navy/45">
                    Current
                  </p>
                  <p className="mt-1 font-sans text-sm font-semibold tabular-nums text-navy">
                    {formatINR(BUYER_SPOTLIGHT.currentBidPaise)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-navy/45">
                    Remaining
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-navy">
                    <CountdownTimer
                      initialSeconds={BUYER_SPOTLIGHT.initialSecondsLeft}
                    />
                  </p>
                </div>
              </div>

              <Link
                href="/discover"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-gold px-5 py-3 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
              >
                Return to auction <span aria-hidden="true">→</span>
              </Link>
            </div>
          </section>

          {/* Active Bids */}
          <section id="active-bids" className="scroll-mt-28 lg:scroll-mt-20">
            <div className="flex items-end justify-between border-b border-navy/15 pb-3">
              <h2 className="font-display text-2xl font-medium text-navy">
                Active bids
              </h2>
              <Link
                href="/discover"
                className="font-sans text-xs font-medium text-navy/70 hover:text-teal transition"
              >
                All 5 bids →
              </Link>
            </div>

            <div className="divide-y divide-navy/10">
              {BUYER_ACTIVE_BIDS.map((item) => {
                const isLeading = item.status === "Leading";
                return (
                  <Link
                    key={item.id}
                    href="/discover"
                    className="flex flex-wrap items-center justify-between gap-4 py-4 hover:bg-navy/[0.02] transition px-1"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden bg-navy/5">
                        <Image
                          src={item.image}
                          alt={item.imageAlt}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-navy/50">
                          {item.lotNumber}
                        </p>
                        <p className="truncate font-display text-base font-medium text-navy">
                          {item.title}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <span className="font-sans text-sm font-semibold tabular-nums text-navy">
                        {formatINR(item.bidPaise)}
                      </span>
                      <CountdownTimer
                        initialSeconds={item.initialSecondsLeft}
                        className="font-mono text-xs text-navy/60"
                      />
                      <span
                        className={`inline-flex min-w-[64px] justify-center px-2.5 py-0.5 font-sans text-[11px] font-semibold ${
                          isLeading
                            ? "bg-teal/15 text-teal"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Ending Soon on Your Watchlist */}
          <section id="watchlist-section" className="scroll-mt-28 lg:scroll-mt-20">
            <div className="flex items-end justify-between border-b border-navy/15 pb-3 mb-6">
              <h2 className="font-display text-2xl font-medium text-navy">
                Ending soon on your watchlist
              </h2>
              <Link
                href="/discover"
                className="font-sans text-xs font-medium text-navy/70 hover:text-teal transition"
              >
                Watchlist →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {BUYER_WATCHLIST_ENDING.map((lot) => (
                <Link
                  key={lot.id}
                  href="/discover"
                  className="group flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy/5">
                    <Image
                      src={lot.image}
                      alt={lot.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-navy/55">
                    <span>{lot.lotNumber}</span>
                    <CountdownTimer
                      initialSeconds={lot.initialSecondsLeft}
                      className="text-navy/70"
                    />
                  </div>
                  <h3 className="mt-1 font-display text-base font-semibold text-navy group-hover:text-teal transition">
                    {lot.title}
                  </h3>
                  <p className="mt-1 font-sans text-xs font-semibold tabular-nums text-navy">
                    {formatINR(lot.currentBidPaise)}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {/* Recent Win + Latest Alerts */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <section id="recent-win-section" className="md:col-span-6 scroll-mt-28 lg:scroll-mt-20">
              <div className="flex items-end justify-between border-b border-navy/15 pb-3 mb-4">
                <h2 className="font-display text-xl font-medium text-navy">
                  Recent win
                </h2>
                <button
                  type="button"
                  onClick={() => handleNavClick("won-auctions")}
                  className="font-sans text-xs font-medium text-navy/70 hover:text-teal transition cursor-pointer"
                >
                  Won auctions →
                </button>
              </div>

              <div className="flex items-center gap-4 border border-navy/10 bg-white p-4">
                <div className="relative h-14 w-16 shrink-0 overflow-hidden bg-navy/5">
                  <Image
                    src={BUYER_RECENT_WIN.image}
                    alt={BUYER_RECENT_WIN.imageAlt}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-navy/50">
                    {BUYER_RECENT_WIN.lotNumber} · {BUYER_RECENT_WIN.closedAtIst}
                  </p>
                  <p className="truncate font-display text-base font-semibold text-navy">
                    {BUYER_RECENT_WIN.title}
                  </p>
                  <p className="mt-0.5 font-sans text-xs text-navy/65">
                    Won at{" "}
                    <span className="font-semibold tabular-nums text-navy">
                      {formatINR(BUYER_RECENT_WIN.winningAmountPaise)}
                    </span>
                  </p>
                </div>
              </div>
            </section>

            <section id="alerts-section" className="md:col-span-6 scroll-mt-28 lg:scroll-mt-20">
              <div className="flex items-end justify-between border-b border-navy/15 pb-3 mb-4">
                <h2 className="font-display text-xl font-medium text-navy">
                  Latest alerts
                </h2>
                <button
                  type="button"
                  onClick={() => handleNavClick("notifications")}
                  className="font-sans text-xs font-medium text-navy/70 hover:text-teal transition cursor-pointer"
                >
                  All alerts →
                </button>
              </div>

              <ul className="divide-y divide-navy/10 border border-navy/10 bg-white px-4">
                {BUYER_ALERTS.slice(
                  0,
                  activeTab === "notifications" ? BUYER_ALERTS.length : 2
                ).map((alert) => (
                  <li
                    key={alert.id}
                    className="flex items-center justify-between gap-4 py-3.5 text-xs font-sans"
                  >
                    <span className="text-navy/80">
                      {alert.message}{" "}
                      <strong className="font-semibold text-navy">
                        {alert.lot}
                      </strong>
                      {alert.detail ? ` ${alert.detail}` : ""}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-navy/50">
                      {alert.timeIst}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Recently Viewed */}
          <section className="pb-6">
            <div className="flex items-end justify-between border-b border-navy/15 pb-3 mb-4">
              <h2 className="font-display text-xl font-medium text-navy">
                Recently viewed
              </h2>
              <Link
                href="/discover"
                className="font-sans text-xs font-medium text-navy/70 hover:text-teal transition"
              >
                Browse catalogue →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {BUYER_RECENTLY_VIEWED.map((item) => (
                <Link
                  key={item.id}
                  href="/discover"
                  className="flex items-center gap-3.5 border border-navy/10 bg-white p-3 hover:border-navy/30 transition"
                >
                  <div className="relative h-12 w-14 shrink-0 overflow-hidden bg-navy/5">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-navy/45">
                      {item.lotNumber}
                    </p>
                    <p className="truncate font-display text-sm font-semibold text-navy">
                      {item.title}
                    </p>
                    <p className="font-sans text-[11px] tabular-nums text-navy/60">
                      {item.meta}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
