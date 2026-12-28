"use client";

import { useEffect, useState } from "react";

interface ToastBannerProps {
  message: string | null;
}

export function ToastBanner({ message }: ToastBannerProps) {
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);

  useEffect(() => {
    if (!message || dismissedFor === message) return;
    const timer = window.setTimeout(() => setDismissedFor(message), 5000);
    return () => window.clearTimeout(timer);
  }, [message, dismissedFor]);

  if (!message || dismissedFor === message) return null;

  return (
    <div
      role="status"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-4 border border-teal/40 bg-navy px-5 py-3.5 text-ivory shadow-lg"
    >
      <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
      <p className="font-sans text-xs font-medium">{message}</p>
      <button
        type="button"
        onClick={() => setDismissedFor(message)}
        aria-label="Dismiss notification"
        className="font-sans text-xs text-ivory/60 hover:text-ivory cursor-pointer"
      >
        ×
      </button>
    </div>
  );
}
