"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelAuctionAction } from "@/app/seller/auctions/actions";

interface CancelAuctionButtonProps {
  auctionId: string;
  productTitle: string;
  onCancelled?: (message: string) => void;
  variant?: "link" | "button";
  label?: string;
}

export function CancelAuctionButton({
  auctionId,
  productTitle,
  onCancelled,
  variant = "link",
  label = "Cancel",
}: CancelAuctionButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    setError(null);
    startTransition(async () => {
      const res = await cancelAuctionAction(auctionId);
      if (res?.error) {
        setError(res.error);
        return;
      }
      setOpen(false);
      onCancelled?.(`Auction for "${productTitle}" was cancelled.`);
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
        {label}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`cancel-auction-${auctionId}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 px-4"
        >
          <div className="w-full max-w-md border border-navy/15 bg-ivory p-6 shadow-xl text-left">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rose-800 mb-2">
              Confirm Cancellation
            </p>
            <h2
              id={`cancel-auction-${auctionId}`}
              className="font-display text-2xl font-medium text-navy"
            >
              Cancel this auction?
            </h2>
            <p className="mt-2 font-sans text-xs leading-relaxed text-navy/70">
              The auction for{" "}
              <strong className="font-semibold text-navy">{productTitle}</strong>{" "}
              will be marked as <strong>Cancelled</strong>. This action cannot
              be undone, though you can schedule a new auction for this product
              later.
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
                Keep auction
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirm}
                className="bg-rose-800 px-4 py-2 font-sans text-xs font-semibold text-ivory hover:bg-rose-900 transition cursor-pointer disabled:opacity-60"
              >
                {isPending ? "Cancelling..." : "Cancel auction"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
