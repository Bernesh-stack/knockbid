import Link from "next/link";
import { notFound } from "next/navigation";
import { updateProductAction } from "@/app/seller/products/actions";
import { ProductForm } from "@/components/seller/product-form";
import { requireUser } from "@/lib/auth/helpers";
import { prisma } from "@/lib/db/prisma";
import { isStorageConfigured } from "@/lib/storage/supabase";
import { getOwnedProduct } from "@/services/product.service";
import { publicUrl } from "@/services/storage.service";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const user = await requireUser();
  const { id } = await params;

  let product;
  try {
    product = await getOwnedProduct(id, user.id ?? "");
  } catch (error) {
    if (error instanceof Error && error.message === "Forbidden") {
      return (
        <div className="border border-rose-800/30 bg-rose-900/5 p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rose-800">
            Access Denied
          </p>
          <h1 className="mt-2 font-display text-2xl text-navy">
            You do not own this product
          </h1>
          <Link
            href="/seller/products"
            className="mt-5 inline-block bg-navy px-4 py-2 font-sans text-xs font-semibold text-ivory"
          >
            Back to My products
          </Link>
        </div>
      );
    }
    notFound();
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const boundAction = updateProductAction.bind(null, product.id);
  const initialImages = product.imagePaths.map((path) => ({
    path,
    url: publicUrl(path),
  }));

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-navy/10 pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-navy/50 mb-2">
            Product P-{product.id.slice(-3).toUpperCase()}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-navy">
            Edit product
          </h1>
          <p className="mt-1 font-sans text-xs text-navy/60">
            Editing locks while an auction is live.
          </p>
        </div>

        <Link
          href="/seller/products"
          className="font-sans text-xs font-medium text-navy/70 hover:text-navy transition"
        >
          Back to My products
        </Link>
      </header>

      <ProductForm
        mode="edit"
        action={boundAction}
        categories={categories}
        storageReady={isStorageConfigured()}
        productId={product.id}
        initialValues={{
          title: product.title,
          description: product.description,
          condition: product.condition,
          categoryId: product.categoryId,
        }}
        initialImages={initialImages}
      />
    </div>
  );
}
