"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/(auth)/auth";
import { createAuctionSchema, rupeesToPaise } from "@/lib/validation/auction";
import { createAuction } from "@/services/auction.service";

export type CreateAuctionState = {
  error?: string;
  fieldErrors?: {
    productId?: string[];
    startingPrice?: string[];
    minimumIncrement?: string[];
    startAt?: string[];
    endAt?: string[];
  };
};

export async function createAuctionAction(
  _prevState: CreateAuctionState,
  formData: FormData
): Promise<CreateAuctionState> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const parsed = createAuctionSchema.safeParse({
    productId: formData.get("productId"),
    startingPrice: formData.get("startingPrice"),
    minimumIncrement: formData.get("minimumIncrement"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { productId, startingPrice, minimumIncrement, startAt, endAt } =
    parsed.data;

  try {
    await createAuction(session.user.id, {
      productId,
      startingPrice: rupeesToPaise(startingPrice),
      minimumIncrement: rupeesToPaise(minimumIncrement),
      startAt,
      endAt,
    });
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not schedule this auction. Please try again.",
    };
  }

  revalidatePath("/seller");
  revalidatePath("/seller/auctions");
  redirect("/seller/auctions?toast=scheduled");
}