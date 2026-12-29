import { canCancelAuction, effectiveStatus } from "@/lib/auction/status";
import { prisma } from "@/lib/db/prisma";

export async function createAuction(
  sellerId: string,
  data: {
    productId: string;
    startingPrice: number; // minor units
    minimumIncrement: number; // minor units
    startAt: Date;
    endAt: Date;
  }
) {
  // Ownership: seller must own the product
  const product = await prisma.product.findUnique({
    where: { id: data.productId },
  });
  if (!product) throw new Error("Product not found");
  if (product.sellerId !== sellerId) throw new Error("Forbidden");

  // No duplicate live/scheduled auction for the same product
  const existing = await prisma.auction.findFirst({
    where: {
      productId: data.productId,
      status: { in: ["SCHEDULED", "ACTIVE"] },
    },
  });
  if (existing) throw new Error("This product already has a live auction");

  return prisma.auction.create({
    data: {
      ...data,
      sellerId,
      currentPrice: data.startingPrice,
      // Derive initial state from server time
      status: data.startAt <= new Date() ? "ACTIVE" : "SCHEDULED",
    },
  });
}

export async function listSellerAuctions(sellerId: string) {
  return prisma.auction.findMany({
    where: { sellerId },
    include: {
      product: { select: { title: true, imagePaths: true } },
      bids: {
        where: { status: "ACCEPTED" },
        orderBy: { amount: "desc" },
        take: 1,
        select: { amount: true },
      },
      _count: { select: { bids: true } },
    },
    orderBy: { startAt: "desc" },
  });
}

export async function getOwnedAuction(auctionId: string, sellerId: string) {
  const auction = await prisma.auction.findUnique({
    where: { id: auctionId },
    include: {
      product: {
        select: {
          title: true,
          imagePaths: true,
          condition: true,
          category: { select: { name: true } },
        },
      },
      bids: {
        where: { status: "ACCEPTED" },
        orderBy: { createdAt: "desc" },
        include: { bidder: { select: { id: true, name: true, email: true } } },
      },
      result: true,
      _count: { select: { bids: true } },
    },
  });

  if (!auction) throw new Error("Auction not found");
  if (auction.sellerId !== sellerId) throw new Error("Forbidden");
  return auction;
}

export async function cancelAuction(auctionId: string, sellerId: string) {
  const auction = await prisma.auction.findUnique({ where: { id: auctionId } });
  if (!auction) throw new Error("Auction not found");
  if (auction.sellerId !== sellerId) throw new Error("Forbidden");

  // Enforce the status state machine using effective server-time status
  const currentStatus = effectiveStatus(auction);
  if (currentStatus === "COMPLETED") {
    throw new Error("Completed auctions cannot be cancelled");
  }
  if (currentStatus === "CANCELLED") {
    throw new Error("Auction is already cancelled");
  }

  const bidCount =
    currentStatus === "ACTIVE"
      ? await prisma.bid.count({ where: { auctionId } })
      : 0;

  if (!canCancelAuction(currentStatus, bidCount)) {
    throw new Error("Cannot cancel an active auction that already has bids");
  }

  return prisma.auction.update({
    where: { id: auctionId },
    data: { status: "CANCELLED" },
  });
}
