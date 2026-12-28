import Link from "next/link";
import {
  ProductsTable,
  type SellerProductRow,
} from "@/components/seller/products-table";
import { requireUser } from "@/lib/auth/helpers";
import { listMyProducts } from "@/services/product.service";
import { publicUrl } from "@/services/storage.service";

interface SellerProductsPageProps {
  searchParams: Promise<{ toast?: string | string[] }>;
}

const TOAST_MESSAGES: Record<string, string> = {
  created: "Product created and added to your catalogue.",
  updated: "Product changes saved.",
  deleted: "Product deleted.",
};

export default async function SellerProductsPage({
  searchParams,
}: SellerProductsPageProps) {
  const user = await requireUser();
  const params = await searchParams;
  const toastKey = Array.isArray(params.toast) ? params.toast[0] : params.toast;
  const initialToast = toastKey ? (TOAST_MESSAGES[toastKey] ?? null) : null;

  const products = await listMyProducts(user.id ?? "");

  const rows: SellerProductRow[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    categoryName: p.category.name,
    condition: p.condition,
    auctionCount: p._count.auctions,
    thumbnailUrl: publicUrl(p.imagePaths[0] ?? ""),
    shortCode: `P-${p.id.slice(-3).toUpperCase()}`,
  }));

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Catalogue Index
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            My products
          </h1>
        </div>

        <Link
          href="/seller/products/new"
          className="bg-gold px-5 py-2.5 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
        >
          New product
        </Link>
      </header>

      <ProductsTable products={rows} initialToast={initialToast} />
    </div>
  );
}
