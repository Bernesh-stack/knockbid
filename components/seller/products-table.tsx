"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DeleteProductButton } from "@/components/seller/delete-product-button";
import { ToastBanner } from "@/components/ui/toast-banner";

export interface SellerProductRow {
  id: string;
  title: string;
  categoryName: string;
  condition: string;
  auctionCount: number;
  thumbnailUrl: string;
  shortCode: string;
}

interface ProductsTableProps {
  products: SellerProductRow[];
  initialToast?: string | null;
  showFilters?: boolean;
}

export function ProductsTable({
  products,
  initialToast = null,
  showFilters = true,
}: ProductsTableProps) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [toastMessage, setToastMessage] = useState<string | null>(initialToast);

  const categories = useMemo(() => {
    const names = Array.from(new Set(products.map((p) => p.categoryName))).sort();
    return ["All", ...names];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "All" && p.categoryName !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${p.shortCode} ${p.title} ${p.categoryName} ${p.condition}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, query, categoryFilter]);

  if (products.length === 0) {
    return (
      <>
        <ToastBanner message={toastMessage} />
        <div className="border border-dashed border-navy/20 bg-white/70 px-6 py-16 text-center">
          <p className="font-display text-2xl text-navy">
            You haven&apos;t listed anything yet.
          </p>
          <p className="mt-2 font-sans text-xs text-navy/65">
            Create your first product to add photographs, condition notes, and
            prepare it for an evening auction.
          </p>
          <Link
            href="/seller/products/new"
            className="mt-6 inline-block bg-gold px-6 py-2.5 font-sans text-xs font-semibold text-navy hover:opacity-90 transition"
          >
            Create your first product
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <ToastBanner message={toastMessage} />

      {showFilters && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID or title..."
              aria-label="Search products"
              className="w-64 border border-navy/15 bg-white px-3.5 py-2 font-sans text-xs text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="border border-navy/15 bg-white px-3 py-2 font-sans text-xs font-medium text-navy focus:border-teal focus:outline-none cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  Category: {cat}
                </option>
              ))}
            </select>
          </div>
          <span className="font-mono text-xs tabular-nums text-navy/55">
            {filtered.length} {filtered.length === 1 ? "item" : "items"}
          </span>
        </div>
      )}

      <div className="overflow-x-auto border-t border-navy/15">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-navy/10 font-mono text-[10px] uppercase tracking-[0.16em] text-navy/50">
              <th className="py-3 pr-4 font-normal">Object</th>
              <th className="py-3 px-4 font-normal">Category</th>
              <th className="py-3 px-4 font-normal">Condition</th>
              <th className="py-3 px-4 font-normal">Auctions</th>
              <th className="py-3 pl-4 text-right font-normal">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10">
            {filtered.map((product) => (
              <tr key={product.id} className="hover:bg-navy/[0.02] transition">
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.thumbnailUrl}
                      alt={product.title}
                      className="h-12 w-16 shrink-0 object-cover bg-navy/5"
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy/50">
                        {product.shortCode}
                      </p>
                      <p className="truncate font-display text-base font-medium text-navy">
                        {product.title}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 font-sans text-xs text-navy/75">
                  {product.categoryName}
                </td>
                <td className="py-4 px-4 font-sans text-xs text-navy/75">
                  {product.condition}
                </td>
                <td className="py-4 px-4">
                  <span className="inline-block bg-navy/[0.06] px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-navy">
                    {product.auctionCount}
                  </span>
                </td>
                <td className="py-4 pl-4 text-right">
                  <div className="inline-flex items-center gap-4">
                    <Link
                      href={`/seller/products/${product.id}/edit`}
                      className="font-sans text-xs font-semibold text-navy underline underline-offset-4 hover:text-teal transition"
                    >
                      Edit
                    </Link>
                    <DeleteProductButton
                      productId={product.id}
                      productTitle={product.title}
                      onDeleted={(msg) => setToastMessage(msg)}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
