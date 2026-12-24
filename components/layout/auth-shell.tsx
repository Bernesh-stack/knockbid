import Link from "next/link";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-ivory text-navy lg:grid lg:grid-cols-12">
      {/* Left editorial brand panel */}
      <aside className="hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between bg-navy text-ivory px-12 py-12 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full border border-gold/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -right-12 h-56 w-56 rounded-full border border-gold/15"
        />

        <div>
          <Link
            href="/"
            className="inline-block font-display text-2xl font-bold tracking-tight text-ivory hover:opacity-90 transition"
          >
            KNOCKBID<span className="text-gold">.</span>
          </Link>
        </div>

        <div className="max-w-sm space-y-6 relative z-10">
          <div className="h-px w-12 bg-gold" />
          <p className="font-sans text-xs uppercase tracking-[0.25em] text-gold">
            The Art of the Auction
          </p>
          <h2 className="font-display text-4xl leading-tight text-ivory">
            Rare finds, <span className="italic text-gold">transparent</span> bidding.
          </h2>
          <p className="font-sans text-sm leading-relaxed text-ivory/70">
            One KNOCKBID account gives you access to both bidding on live lots
            and listing your own exceptional items.
          </p>
        </div>

        <p className="font-sans text-xs text-ivory/45 relative z-10">
          © 2026 KNOCKBID. All rights reserved.
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex min-h-screen flex-col lg:col-span-7">
        {/* Compact brand header for mobile / tablet */}
        <header className="flex items-center justify-between px-6 py-6 sm:px-10 lg:hidden border-b border-navy/10">
          <Link
            href="/"
            className="font-display text-xl font-bold tracking-tight text-navy"
          >
            KNOCKBID<span className="text-gold">.</span>
          </Link>
          <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-teal">
            Live Auctions
          </span>
        </header>

        <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-10 lg:px-16">
          <div className="w-full max-w-md">
            <p className="font-sans text-xs uppercase tracking-[0.25em] text-teal mb-3">
              {eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-navy">
              {title}
            </h1>
            <p className="mt-2 font-sans text-sm leading-relaxed text-navy/70">
              {subtitle}
            </p>

            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
