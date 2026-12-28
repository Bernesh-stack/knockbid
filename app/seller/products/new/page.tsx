import Link from "next/link";
import { createProductAction } from "@/app/seller/products/new/actions";
import { ProductForm } from "@/components/seller/product-form";
import { requireUser } from "@/lib/auth/helpers";
import { prisma } from "@/lib/db/prisma";
import { isStorageConfigured } from "@/lib/storage/supabase";

export default async function NewProductPage() {
  await requireUser();
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-navy/10 pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Catalogue Entry
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            New product
          </h1>
        </div>

        <Link
          href="/seller/products"
          className="font-sans text-xs font-medium text-navy/70 hover:text-navy transition"
        >
          Back to My products
        </Link>
      </header>

      <ProductForm
        mode="create"
        action={createProductAction}
        categories={categories}
        storageReady={isStorageConfigured()}
      />
    </div>
  );
}
