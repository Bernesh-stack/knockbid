import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { AuctionCard } from "@/components/auction/AuctionCard";
import { DiscoverSkeleton } from "@/app/discover/loading";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { prisma } from "@/lib/db/prisma";
import { listAuctions } from "@/services/marketplace.service";

type MarketplaceStatus = "ACTIVE" | "SCHEDULED" | "COMPLETED";

export const metadata: Metadata = {
  title: "Discover Lots | KNOCKBID",
  description:
    "Browse live, upcoming, and completed auction lots across photography, audio, timepieces, furniture, motorcycles, textiles, and lighting.",
};

interface DiscoverSearchParams {
  q?: string | string[];
  category?: string | string[];
  status?: string | string[];
}

interface DiscoverPageProps {
  searchParams: Promise<DiscoverSearchParams>;
}

const VALID_STATUSES = new Set<MarketplaceStatus>([
  "ACTIVE",
  "SCHEDULED",
  "COMPLETED",
]);

const STATUS_TABS: { key: MarketplaceStatus | "ALL"; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "ACTIVE", label: "Live" },
  { key: "SCHEDULED", label: "Upcoming" },
  { key: "COMPLETED", label: "Ended" },
];

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? "";
  return value?.trim() ?? "";
}

function parseStatus(raw: string): MarketplaceStatus | undefined {
  const upper = raw.toUpperCase();
  if (VALID_STATUSES.has(upper as MarketplaceStatus)) {
    return upper as MarketplaceStatus;
  }
  return undefined;
}

function buildDiscoverHref(params: {
  q?: string;
  category?: string;
  status?: MarketplaceStatus;
}): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.category) sp.set("category", params.category);
  if (params.status) sp.set("status", params.status);
  const query = sp.toString();
  return query ? `/discover?${query}` : "/discover";
}

async function DiscoverContent({ searchParams }: DiscoverPageProps) {
  await io();
  const params = await searchParams;

  const q = firstParam(params.q);
  const rawCategory = firstParam(params.category);
  const category =
    rawCategory && rawCategory.toLowerCase() !== "all"
      ? rawCategory
      : undefined;
  const status = parseStatus(firstParam(params.status));

  const [auctions, categories] = await Promise.all([
    listAuctions({
      q: q || undefined,
      category,
      status,
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const hasFilters = Boolean(q || category || status);
  const activeTab: MarketplaceStatus | "ALL" = status ?? "ALL";

  return (
    <div className="mx-auto max-w-7xl px-6 md:px-12 py-12 md:py-16">
      {/* Header + Search Bar */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/55 mb-2">
            Multi-Category Catalogue
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-navy">
            Discover lots
          </h1>
        </div>

        <form
          action="/discover"
          method="get"
          className="relative flex w-full items-center gap-2 md:w-[460px]"
        >
          {category && (
            <input type="hidden" name="category" value={category} />
          )}
          {status && <input type="hidden" name="status" value={status} />}

          <div className="relative flex-1">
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
              name="q"
              defaultValue={q}
              key={q}
              placeholder="Search by object, maker, or description..."
              aria-label="Search auctions"
              className="w-full border border-navy/15 bg-white pl-10 pr-4 py-3 font-sans text-xs text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 transition"
            />
          </div>

          <button
            type="submit"
            className="shrink-0 bg-navy px-5 py-3 font-sans text-xs font-semibold text-ivory hover:opacity-90 transition cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Category Filter Chips */}
      <nav
        aria-label="Categories"
        className="mt-8 flex flex-wrap items-center gap-2"
      >
        <Link
          href={buildDiscoverHref({ q: q || undefined, status })}
          className={`border px-3.5 py-1.5 font-sans text-xs font-medium transition ${
            !category
              ? "border-navy bg-navy text-ivory"
              : "border-navy/15 bg-white text-navy/75 hover:border-navy/40 hover:text-navy"
          }`}
        >
          All categories
        </Link>

        {categories.map((cat) => {
          const isActive = category === cat.slug;
          return (
            <Link
              key={cat.id}
              href={buildDiscoverHref({
                q: q || undefined,
                category: cat.slug,
                status,
              })}
              className={`border px-3.5 py-1.5 font-sans text-xs font-medium transition ${
                isActive
                  ? "border-navy bg-navy text-ivory"
                  : "border-navy/15 bg-white text-navy/75 hover:border-navy/40 hover:text-navy"
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </nav>

      {/* Status Tabs + Result Count */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-navy/10 py-4">
        <nav
          aria-label="Auction status tabs"
          className="inline-flex border border-navy/15 bg-white p-0.5"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            const nextStatus = tab.key === "ALL" ? undefined : tab.key;
            return (
              <Link
                key={tab.key}
                href={buildDiscoverHref({
                  q: q || undefined,
                  category,
                  status: nextStatus,
                })}
                aria-current={isActive ? "page" : undefined}
                className={`px-3.5 py-1.5 font-sans text-xs font-medium transition ${
                  isActive
                    ? "bg-navy text-ivory"
                    : "text-navy/70 hover:text-navy"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          {hasFilters && (
            <Link
              href="/discover"
              className="font-sans text-xs font-medium text-teal underline underline-offset-4 hover:opacity-80 transition"
            >
              Clear filters
            </Link>
          )}
          <span className="font-mono text-xs tabular-nums text-navy/55">
            {auctions.length} {auctions.length === 1 ? "lot" : "lots"}
          </span>
        </div>
      </div>

      {/* AuctionCard Grid */}
      {auctions.length === 0 ? (
        <div className="mt-12 border border-dashed border-navy/20 bg-white/70 px-6 py-16 text-center">
          <p className="font-display text-2xl text-navy">
            No auctions match your filters
          </p>
          <p className="mt-2 font-sans text-xs text-navy/65">
            {hasFilters
              ? "Try adjusting your search query, choosing another category, or switching status tabs."
              : "There are no scheduled, live, or completed auctions yet. Check back soon."}
          </p>
          {hasFilters && (
            <Link
              href="/discover"
              className="mt-6 inline-block bg-navy px-5 py-2.5 font-sans text-xs font-semibold text-ivory hover:opacity-90 transition"
            >
              Reset filters
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {auctions.map((auction) => (
            <AuctionCard key={auction.id} auction={auction} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DiscoverPage({ searchParams }: DiscoverPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-ivory text-navy">
      <SiteHeader showDiscover />

      <main className="flex-1">
        <Suspense fallback={<DiscoverSkeleton />}>
          <DiscoverContent searchParams={searchParams} />
        </Suspense>
      </main>

      <SiteFooter variant="discover" />
    </div>
  );
}
