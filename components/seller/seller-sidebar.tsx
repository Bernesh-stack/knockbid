"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PRIMARY_LINKS = [
  { href: "/seller", label: "Overview", exact: true },
  { href: "/seller/products", label: "My products", exact: false },
  { href: "/seller/auctions", label: "Manage auctions", exact: false },
  { href: "/seller/results", label: "Results", exact: false },
  { href: "/seller#recent-events", label: "Notifications", badge: 3, exact: false },
];

const SECONDARY_LINKS = [
  { href: "/dashboard", label: "Buyer view" },
  { href: "/seller#recent-events", label: "Settings" },
];

export function SellerSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-14 z-30 w-full shrink-0 border-b border-navy/10 bg-[#FAF6F0] lg:w-56 lg:self-start lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <nav
        aria-label="Seller workspace navigation"
        className="flex gap-1 overflow-x-auto px-4 py-3 lg:flex-col lg:gap-0.5 lg:px-0 lg:py-8"
      >
        {PRIMARY_LINKS.map((item) => {
          const isActive = item.href.includes("#")
            ? false
            : item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`relative flex shrink-0 items-center justify-between gap-3 px-4 py-2.5 text-left font-sans text-xs transition lg:px-6 ${
                isActive
                  ? "bg-navy/[0.04] font-semibold text-navy"
                  : "text-navy/65 hover:bg-navy/[0.03] hover:text-navy"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1 bottom-1 w-0.5 bg-gold"
                />
              )}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="font-mono text-[10px] font-semibold tabular-nums text-navy">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div
          aria-hidden="true"
          className="hidden lg:block my-4 mx-6 border-t border-navy/10"
        />

        {SECONDARY_LINKS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex shrink-0 items-center px-4 py-2.5 text-left font-sans text-xs text-navy/65 hover:bg-navy/[0.03] hover:text-navy transition lg:px-6"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
