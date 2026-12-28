"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CountdownTimer } from "@/components/auction/countdown-timer";
import {
  DISCOVER_CATEGORIES,
  DISCOVER_CONDITIONS,
  DISCOVER_LOTS,
  formatINR,
  type LotCondition,
  type LotStatus,
} from "@/lib/data/mock-auctions";

type PriceFilter = "ANY" | "UNDER_20K" | "20K_50K" | "ABOVE_50K";
type StatusFilter = "ALL" | LotStatus;
type SortOption = "ENDING_SOON" | "PRICE_ASC" | "PRICE_DESC" | "NEWEST";

interface DiscoverCatalogueProps {
  initialCategory?: string;
}

export function DiscoverCatalogue({
  initialCategory = "All",
}: DiscoverCatalogueProps) {
  const validInitialCategory = DISCOVER_CATEGORIES.includes(
    initialCategory as (typeof DISCOVER_CATEGORIES)[number]
  )
    ? initialCategory
    : "All";

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(validInitialCategory);
  const [condition, setCondition] = useState<"All" | LotCondition>("All");
  const [priceRange, setPriceRange] = useState<PriceFilter>("ANY");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [sort, setSort] = useState<SortOption>("ENDING_SOON");
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());

  const toggleSaved = (id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setCondition("All");
    setPriceRange("ANY");
    setStatus("ALL");
    setSort("ENDING_SOON");
  };

  const filteredLots = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = DISCOVER_LOTS.filter((lot) => {
      if (category !== "All" && lot.category !== category) return false;
      if (condition !== "All" && lot.condition !== condition) return false;
      if (status !== "ALL" && lot.status !== status) return false;

      if (priceRange === "UNDER_20K" && lot.currentBidPaise >= 2000000)
        return false;
      if (
        priceRange === "20K_50K" &&
        (lot.currentBidPaise < 2000000 || lot.currentBidPaise > 5000000)
      )
        return false;
      if (priceRange === "ABOVE_50K" && lot.currentBidPaise <= 5000000)
        return false;

      if (q) {
        const hay = `${lot.lotNumber} ${lot.discoverTitle} ${lot.title} ${lot.category} ${lot.city} ${lot.condition}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sort === "PRICE_ASC") {
      sorted.sort((a, b) => a.currentBidPaise - b.currentBidPaise);
    } else if (sort === "PRICE_DESC") {
      sorted.sort((a, b) => b.currentBidPaise - a.currentBidPaise);
    } else if (sort === "NEWEST") {
      sorted.sort((a, b) => b.lotNumber.localeCompare(a.lotNumber));
    } else {
      // Ending soon: keep live lots in default showcase order ahead of upcoming
      sorted.sort((a, b) => {
        if (a.status !== b.status) return a.status === "LIVE" ? -1 : 1;
        return 0;
      });
    }

    return sorted;
  }, [query, category, condition, priceRange, status, sort]);

  return (
    <div className="mx-auto max-w-7xl px-6 md:px-12 py-12 md:py-16">
      {/* Header Row */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/55 mb-2">
            Multi-Category Catalogue
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-navy">
            Discover lots
          </h1>
        </div>

        <div className="relative w-full md:w-[440px]">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/45"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by object, maker, category or lot ID..."
            aria-label="Search lots"
            className="w-full border border-navy/15 bg-white pl-10 pr-4 py-3 font-sans text-xs text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 transition"
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-8 flex flex-col gap-4 border-y border-navy/10 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Category select */}
          <label className="relative inline-flex items-center">
            <span className="sr-only">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="appearance-none border border-navy/15 bg-white pl-3 pr-7 py-2 font-sans text-xs font-medium text-navy focus:border-teal focus:outline-none cursor-pointer"
            >
              {DISCOVER_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  Category: {cat}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2.5 text-[10px] text-navy/50">
              ▾
            </span>
          </label>

          {/* Condition select */}
          <label className="relative inline-flex items-center">
            <span className="sr-only">Condition</span>
            <select
              value={condition}
              onChange={(e) =>
                setCondition(e.target.value as "All" | LotCondition)
              }
              className="appearance-none border border-navy/15 bg-white pl-3 pr-7 py-2 font-sans text-xs font-medium text-navy focus:border-teal focus:outline-none cursor-pointer"
            >
              {DISCOVER_CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  Condition: {cond}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2.5 text-[10px] text-navy/50">
              ▾
            </span>
          </label>

          {/* Price select */}
          <label className="relative inline-flex items-center">
            <span className="sr-only">Price range</span>
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as PriceFilter)}
              className="appearance-none border border-navy/15 bg-white pl-3 pr-7 py-2 font-sans text-xs font-medium text-navy focus:border-teal focus:outline-none cursor-pointer"
            >
              <option value="ANY">Price: Any</option>
              <option value="UNDER_20K">Price: Under ₹20,000</option>
              <option value="20K_50K">Price: ₹20k – ₹50k</option>
              <option value="ABOVE_50K">Price: Above ₹50,000</option>
            </select>
            <span className="pointer-events-none absolute right-2.5 text-[10px] text-navy/50">
              ▾
            </span>
          </label>

          {/* Status segmented toggle */}
          <div
            role="group"
            aria-label="Auction status filter"
            className="inline-flex border border-navy/15 bg-white p-0.5"
          >
            {(
              [
                { key: "ALL", label: "All" },
                { key: "LIVE", label: "Live" },
                { key: "UPCOMING", label: "Upcoming" },
              ] as const
            ).map((opt) => {
              const active = status === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setStatus(opt.key)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 font-sans text-xs font-medium transition cursor-pointer ${
                    active
                      ? "bg-navy text-ivory"
                      : "text-navy/70 hover:text-navy"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-xs tabular-nums text-navy/55">
            {filteredLots.length} {filteredLots.length === 1 ? "lot" : "lots"}
          </span>

          <label className="relative inline-flex items-center">
            <span className="sr-only">Sort lots</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="appearance-none border border-navy/15 bg-white pl-3 pr-7 py-2 font-sans text-xs font-medium text-navy focus:border-teal focus:outline-none cursor-pointer"
            >
              <option value="ENDING_SOON">Sort: Ending soon</option>
              <option value="PRICE_ASC">Sort: Price low to high</option>
              <option value="PRICE_DESC">Sort: Price high to low</option>
              <option value="NEWEST">Sort: Lot number</option>
            </select>
            <span className="pointer-events-none absolute right-2.5 text-[10px] text-navy/50">
              ▾
            </span>
          </label>
        </div>
      </div>

      {/* Lots Grid */}
      {filteredLots.length === 0 ? (
        <div className="mt-16 border border-navy/10 bg-[#FAF6F0] px-6 py-16 text-center">
          <p className="font-display text-2xl text-navy">No matching lots</p>
          <p className="mt-2 font-sans text-xs text-navy/65">
            Try adjusting your search or clearing one of the active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 bg-navy px-5 py-2.5 font-sans text-xs font-semibold text-ivory hover:opacity-90 transition cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {filteredLots.map((lot) => {
            const isSaved = savedIds.has(lot.id);
            return (
              <article key={lot.id} className="group flex flex-col">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy/5">
                  <Link href="/dashboard" className="block h-full w-full">
                    <Image
                      src={lot.image}
                      alt={lot.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleSaved(lot.id)}
                    aria-label={
                      isSaved
                        ? `Remove ${lot.discoverTitle} from watchlist`
                        : `Save ${lot.discoverTitle} to watchlist`
                    }
                    aria-pressed={isSaved}
                    className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center bg-white/95 text-navy shadow-sm hover:bg-white transition cursor-pointer"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill={isSaved ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={isSaved ? "text-gold" : "text-navy/75"}
                      aria-hidden="true"
                    >
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>

                <Link href="/dashboard" className="mt-3.5 flex flex-col flex-1">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-navy/55">
                    <span>{lot.lotNumber}</span>
                    {lot.status === "LIVE" ? (
                      <span className="inline-flex items-center gap-1.5 text-navy/70">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-teal"
                          aria-hidden="true"
                        />
                        <CountdownTimer
                          initialSeconds={lot.initialSecondsLeft}
                        />
                      </span>
                    ) : (
                      <span className="text-navy/60">{lot.startsAtIst}</span>
                    )}
                  </div>

                  <h2 className="mt-1.5 font-display text-lg font-semibold leading-snug text-navy group-hover:text-teal transition">
                    {lot.discoverTitle}
                  </h2>

                  <p className="mt-1 font-sans text-xs text-navy/60">
                    {lot.category} · {lot.condition}
                  </p>

                  <div className="mt-auto pt-4 border-b border-navy/15 pb-3">
                    <span className="font-sans text-sm font-semibold tabular-nums text-navy">
                      {formatINR(lot.currentBidPaise)}
                    </span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
