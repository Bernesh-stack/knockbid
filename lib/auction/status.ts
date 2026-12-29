import type { AuctionStatus } from "@prisma/client";

export const ALLOWED_TRANSITIONS: Record<AuctionStatus, readonly AuctionStatus[]> = {
  SCHEDULED: ["ACTIVE", "CANCELLED"],
  ACTIVE: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransitionStatus(
  from: AuctionStatus,
  to: AuctionStatus
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

/**
 * Checks whether a seller can cancel an auction given its current state and bid count.
 * - SCHEDULED -> CANCELLED: always allowed before start
 * - ACTIVE    -> CANCELLED: only allowed when zero bids exist
 * - COMPLETED / CANCELLED: terminal (cannot cancel)
 */
export function canCancelAuction(
  status: AuctionStatus,
  bidCount: number
): boolean {
  if (!canTransitionStatus(status, "CANCELLED")) return false;
  if (status === "ACTIVE" && bidCount > 0) return false;
  return true;
}

/**
 * Computes the effective display status dynamically from server time
 * so the UI stays accurate before the scheduled closure job runs.
 */
export function effectiveStatus(
  auction: { status: AuctionStatus | string; startAt: Date; endAt: Date },
  now: Date = new Date()
): AuctionStatus {
  if (auction.status === "CANCELLED") return "CANCELLED";
  if (auction.status === "COMPLETED") return "COMPLETED";
  if (now < auction.startAt) return "SCHEDULED";
  if (now >= auction.endAt) return "COMPLETED";
  return "ACTIVE";
}
