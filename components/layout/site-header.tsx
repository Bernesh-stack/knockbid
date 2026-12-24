import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { logout } from "@/app/(auth)/actions";
import { auth } from "@/lib/(auth)/auth";

async function HeaderSession() {
  await io();
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="flex items-center gap-4">
        <Link
          href="/login"
          className="font-sans text-sm font-medium text-navy/80 hover:text-navy transition"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="bg-navy px-4 py-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ivory hover:opacity-90 transition"
        >
          Create account
        </Link>
      </div>
    );
  }

  const isSeller = session.user.role === "SELLER";
  const displayName = session.user.name ?? session.user.email ?? "Account";

  return (
    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
      <Link
        href={isSeller ? "/seller" : "/dashboard"}
        className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-teal hover:text-navy transition"
      >
        {isSeller ? "Sell" : "My Bids"}
      </Link>

      <span className="font-sans text-sm text-navy/80">
        {displayName}
      </span>

      <form action={logout}>
        <button
          type="submit"
          className="border border-navy/20 px-4 py-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-navy hover:border-navy/50 transition cursor-pointer"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-navy/10 bg-ivory">
      <nav className="flex items-center justify-between gap-4 px-6 md:px-16 py-6">
        <Link
          href="/"
          className="font-display text-2xl font-bold tracking-tight text-navy hover:opacity-90 transition"
        >
          KNOCKBID<span className="text-gold">.</span>
        </Link>

        <Suspense
          fallback={
            <span className="font-sans text-xs uppercase tracking-[0.2em] text-navy/50">
              The Art of the Auction
            </span>
          }
        >
          <HeaderSession />
        </Suspense>
      </nav>
    </header>
  );
}
