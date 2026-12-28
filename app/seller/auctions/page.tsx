import Link from "next/link";
import { ManageAuctionsView } from "@/components/seller/manage-auctions-view";
import { requireUser } from "@/lib/auth/helpers";

export default async function ManageAuctionsPage() {
  await requireUser();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Daily Run Sheet
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            Manage auctions
          </h1>
        </div>

        <Link
          href="/seller/products/new"
          className="bg-gold px-5 py-2.5 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
        >
          Schedule an auction
        </Link>
      </header>

      <ManageAuctionsView />
    </div>
  );
}
