"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/(auth)/auth";
import { cancelAuction } from "@/services/auction.service";

export async function cancelAuctionAction(
  auctionId: string
): Promise<{ error?: string }> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  try {
    await cancelAuction(auctionId, session.user.id);
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not cancel this auction.",
    };
  }

  revalidatePath("/seller");
  revalidatePath("/seller/auctions");
  revalidatePath(`/seller/auctions/${auctionId}`);
  return {};
}
