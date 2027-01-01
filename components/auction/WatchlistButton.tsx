"use client";

import { useState, useTransition } from "react";
import { toggleWatchlistAction } from "@/app/auctions/[id]/actions";

interface WatchlistButtonProps {
  auctionId: string;
  initialSaved: boolean;
}

export function WatchlistButton({
  auctionId,
  initialSaved,
}: WatchlistButtonProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    setError(null);
    startTransition(async () => {
      const result = await toggleWatchlistAction(auctionId);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (typeof result.saved === "boolean") {
        setSaved(result.saved);
      }
    });
  };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        aria-pressed={saved}
        className={`flex w-full items-center justify-center gap-2 border px-4 py-2.5 font-sans text-xs font-medium transition cursor-pointer disabled:opacity-60 ${
          saved
            ? "border-gold bg-gold/15 text-gold hover:bg-gold/25"
            : "border-ivory/25 text-ivory/90 hover:border-ivory hover:text-ivory"
        }`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
        <span>
          {isPending
            ? "Updating..."
            : saved
              ? "Saved in watchlist"
              : "Save to watchlist"}
        </span>
      </button>

      {error && (
        <p role="alert" className="text-center font-sans text-[11px] text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}
