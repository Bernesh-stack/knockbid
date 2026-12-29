import Link from "next/link";
import {
  CreateAuctionForm,
  type EligibleProduct,
} from "@/components/seller/create-auction-form";
import { requireUser } from "@/lib/auth/helpers";
import { listAuctionableProducts } from "@/services/product.service";
import { publicUrl } from "@/services/storage.service";

function toLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default async function NewAuctionPage() {
  const user = await requireUser();
  const rawProducts = await listAuctionableProducts(user.id ?? "");

  const products: EligibleProduct[] = rawProducts.map((p) => ({
    id: p.id,
    title: p.title,
    categoryName: p.category.name,
    condition: p.condition,
    thumbnailUrl: publicUrl(p.imagePaths[0] ?? ""),
    shortCode: `P-${p.id.slice(-3).toUpperCase()}`,
  }));

  const now = new Date();
  const defaultStart = new Date(now.getTime() + 15 * 60000);
  const defaultEnd = new Date(defaultStart.getTime() + 7 * 60000);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-navy/10 pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Schedule Live Sale
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            Create auction
          </h1>
        </div>

        <Link
          href="/seller/auctions"
          className="font-sans text-xs font-medium text-navy/70 hover:text-navy transition"
        >
          Back to Manage auctions
        </Link>
      </header>

      <CreateAuctionForm
        products={products}
        defaultStartLocal={toLocalInput(defaultStart)}
        defaultEndLocal={toLocalInput(defaultEnd)}
      />
    </div>
  );
}
