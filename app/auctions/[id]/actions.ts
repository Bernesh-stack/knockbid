"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/(auth)/auth";
import { prisma } from "@/lib/db/prisma";

export async function toggleWatchlistAction(
  auctionId: string
): Promise<{ saved?: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  try {
    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
      select: { id: true },
    });
    if (!auction) {
      return { error: "Auction not found." };
    }

    const existing = await prisma.watchlist.findUnique({
      where: {
        userId_auctionId: {
          userId,
          auctionId,
        },
      },
      select: { id: true },
    });

    if (existing) {
      await prisma.watchlist.delete({
        where: { id: existing.id },
      });
      revalidatePath(`/auctions/${auctionId}`);
      revalidatePath("/dashboard");
      return { saved: false };
    }

    await prisma.watchlist.create({
      data: {
        userId,
        auctionId,
      },
    });
    revalidatePath(`/auctions/${auctionId}`);
    revalidatePath("/dashboard");
    return { saved: true };
  } catch (error) {
    console.error("[watchlist] Failed to toggle:", error);
    return { error: "Could not update your watchlist right now." };
  }
}
