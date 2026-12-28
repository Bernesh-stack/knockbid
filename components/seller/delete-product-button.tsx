"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProductAction } from "@/app/seller/products/actions";

interface DeleteProductButtonProps {
  productId: string;
  productTitle: string;
  redirectOnDelete?: boolean;
  onDeleted?: (message: string) => void;
  variant?: "link" | "button";
}

export function DeleteProductButton({
  productId,
  productTitle,
  redirectOnDelete = false,
  onDeleted,
  variant = "link",
}: DeleteProductButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    setError(null);
    startTransition(async () => {
      const res = await deleteProductAction(productId);
      if (res?.error) {
        setError(res.error);
        return;
      }
      setOpen(false);
      if (redirectOnDelete) {
        router.push("/seller/products?toast=deleted");
        return;
      }
      onDeleted?.(`"${productTitle}" was deleted.`);
      router.refresh();
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className={
          variant === "button"
            ? "border border-rose-800/30 px-4 py-2 font-sans text-xs font-semibold text-rose-800 hover:bg-rose-50 transition cursor-pointer"
            : "font-sans text-xs font-medium text-rose-800 hover:underline underline-offset-4 cursor-pointer"
        }
      >
        Delete
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`delete-title-${productId}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 px-4"
        >
          <div className="w-full max-w-md border border-navy/15 bg-ivory p-6 shadow-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rose-800 mb-2">
              Confirm Deletion
            </p>
            <h2
              id={`delete-title-${productId}`}
              className="font-display text-2xl font-medium text-navy"
            >
              Delete this product?
            </h2>
            <p className="mt-2 font-sans text-xs leading-relaxed text-navy/70">
              <strong className="font-semibold text-navy">{productTitle}</strong>{" "}
              and its uploaded photographs will be permanently removed. Products
              with active or scheduled auctions cannot be deleted.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 border border-rose-800/30 bg-rose-900/5 px-3 py-2 font-sans text-xs text-rose-900"
              >
                {error}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setOpen(false)}
                className="border border-navy/20 px-4 py-2 font-sans text-xs font-medium text-navy hover:border-navy/50 transition cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirm}
                className="bg-rose-800 px-4 py-2 font-sans text-xs font-semibold text-ivory hover:bg-rose-900 transition cursor-pointer disabled:opacity-60"
              >
                {isPending ? "Deleting..." : "Delete product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
