import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { logout } from "@/app/(auth)/actions";
import { DashboardTopbarControls } from "@/components/layout/dashboard-topbar-controls";
import { StickyHeaderFrame } from "@/components/layout/sticky-header-frame";
import { auth } from "@/lib/(auth)/auth";

interface SiteHeaderProps {
  showDiscover?: boolean;
  showDashboardControls?: boolean;
  fullWidth?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

async function HeaderSession({
  showDiscover,
  showDashboardControls,
}: {
  showDiscover: boolean;
  showDashboardControls: boolean;
}) {
  await io();
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="flex items-center gap-4">
        <Link
          href="/discover"
          aria-label="Search auctions"
          className="hidden sm:inline-flex items-center text-ivory/75 hover:text-ivory transition"
        >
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
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </Link>
        <Link
          href="/login"
          className="font-sans text-xs font-medium text-ivory/90 hover:text-ivory transition"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="bg-gold px-4 py-2 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
        >
          Create account
        </Link>
      </div>
    );
  }

  const isSeller = session.user.role === "SELLER";
  const displayName = session.user.name ?? session.user.email ?? "Account";
  const initials = getInitials(displayName);

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      {showDashboardControls && (
        <DashboardTopbarControls
          initialMode={isSeller ? "SELLING" : "BUYING"}
        />
      )}

      {!showDiscover && !showDashboardControls && (
        <Link
          href={isSeller ? "/seller" : "/dashboard"}
          className="hidden sm:inline font-sans text-xs font-semibold uppercase tracking-[0.14em] text-gold hover:opacity-85 transition"
        >
          {isSeller ? "Sell" : "My Bids"}
        </Link>
      )}

      <Link
        href={isSeller ? "/seller" : "/dashboard"}
        className="flex items-center gap-2.5 hover:opacity-90 transition"
      >
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold font-sans text-[11px] font-bold text-navy">
          {initials}
        </span>
        <span className="hidden sm:inline font-sans text-xs font-medium text-ivory/95">
          {displayName}
        </span>
      </Link>

      <form action={logout}>
        <button
          type="submit"
          className="border border-ivory/25 px-3 py-1.5 font-sans text-[11px] font-medium text-ivory/85 hover:border-ivory hover:text-ivory transition cursor-pointer"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}

export function SiteHeader({
  showDiscover = false,
  showDashboardControls = false,
  fullWidth = false,
}: SiteHeaderProps) {
  return (
    <StickyHeaderFrame>
      <nav
        className={`flex h-14 items-center justify-between gap-4 px-6 ${
          fullWidth ? "w-full md:px-8" : "mx-auto max-w-7xl md:px-12"
        }`}
      >
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="flex items-center gap-2 font-display text-sm font-bold tracking-[0.18em] text-ivory hover:opacity-90 transition"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gold"
              aria-hidden="true"
            >
              <path d="m14.5 12.5-8 8a2.12 2.12 0 1 1-3-3l8-8" />
              <path d="m16 16 6-6" />
              <path d="m8 8 6-6" />
              <path d="m9 7 8 8" />
              <path d="m21 11-8-8" />
            </svg>
            <span>KNOCKBID</span>
          </Link>

          {showDiscover && (
            <Link
              href="/discover"
              className="font-sans text-xs text-ivory/75 hover:text-ivory transition"
            >
              Discover
            </Link>
          )}
        </div>

        <Suspense
          fallback={
            <span className="font-sans text-xs text-ivory/60">Loading...</span>
          }
        >
          <HeaderSession
            showDiscover={showDiscover}
            showDashboardControls={showDashboardControls}
          />
        </Suspense>
      </nav>
    </StickyHeaderFrame>
  );
}
