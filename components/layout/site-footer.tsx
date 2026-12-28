import Link from "next/link";

interface SiteFooterProps {
  variant?: "landing" | "discover";
}

export function SiteFooter({ variant = "landing" }: SiteFooterProps) {
  return (
    <footer className="bg-ivory border-t border-navy/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 md:px-12 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-sans">
          <Link
            href="/"
            className="font-display text-sm font-bold tracking-[0.14em] text-navy"
          >
            KNOCKBID
          </Link>
          <span className="text-navy/55">
            Indian Design &amp; Collector Auction Catalogue · All times IST · Prices in INR (₹)
          </span>
        </div>

        {variant === "discover" ? (
          <nav className="flex flex-wrap items-center gap-5 font-sans text-xs text-navy/65">
            <Link href="/" className="hover:text-navy transition">
              Home
            </Link>
            <Link
              href="/discover?category=Photography"
              className="hover:text-navy transition"
            >
              Photography
            </Link>
            <Link href="/#how-it-works" className="hover:text-navy transition">
              Terms
            </Link>
          </nav>
        ) : (
          <nav className="flex flex-wrap items-center gap-5 font-sans text-xs text-navy/65">
            <Link href="/discover" className="hover:text-navy transition">
              Catalogue
            </Link>
            <Link
              href="/discover?category=Photography"
              className="hover:text-navy transition"
            >
              Photography
            </Link>
            <Link href="/#how-it-works" className="hover:text-navy transition">
              Terms
            </Link>
            <Link href="/#how-it-works" className="hover:text-navy transition">
              Privacy
            </Link>
          </nav>
        )}
      </div>
    </footer>
  );
}
