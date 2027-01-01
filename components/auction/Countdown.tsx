"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  /** Server-supplied ISO timestamp (e.g. auction.startAt or auction.endAt). */
  target: string;
  label: string;
  /** Optional server-computed remaining ms to avoid SSR/client hydration drift. */
  initialRemainingMs?: number;
  expiredLabel?: string;
  labelClassName?: string;
  valueClassName?: string;
  expiredClassName?: string;
}

/**
 * Display-only countdown seeded from a server timestamp.
 * The server remains the authority on auction start/end timing.
 */
export function Countdown({
  target,
  label,
  initialRemainingMs,
  expiredLabel = "Ended",
  labelClassName = "text-xs uppercase text-navy/60",
  valueClassName = "font-display text-2xl text-gold",
  expiredClassName = "text-sm font-medium text-navy/60",
}: CountdownProps) {
  const [left, setLeft] = useState<number>(() =>
    initialRemainingMs !== undefined
      ? initialRemainingMs
      : new Date(target).getTime() - Date.now()
  );

  useEffect(() => {
    const targetMs = new Date(target).getTime();
    if (Number.isNaN(targetMs)) return;

    const timer = window.setInterval(() => {
      setLeft(targetMs - Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [target]);

  if (left <= 0) {
    return <span className={expiredClassName}>{expiredLabel}</span>;
  }

  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);

  return (
    <div>
      <div className={labelClassName}>{label}</div>
      <div className={`tabular-nums ${valueClassName}`}>
        {m}m {s.toString().padStart(2, "0")}s
      </div>
    </div>
  );
}
