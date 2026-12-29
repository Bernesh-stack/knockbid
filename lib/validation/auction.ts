import { z } from "zod";

export const MIN_AUCTION_DURATION_MINUTES = 5;
export const MAX_AUCTION_DURATION_MINUTES = 10;

export const createAuctionSchema = z
  .object({
    productId: z.string().trim().min(1, "Select a product"),
    startingPrice: z.coerce
      .number()
      .positive("Starting price must be positive"),
    minimumIncrement: z.coerce
      .number()
      .positive("Increment must be positive"),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
  })
  .refine((d) => d.endAt > d.startAt, {
    message: "End time must be after start time",
    path: ["endAt"],
  })
  .refine(
    (d) => {
      const minutes = (d.endAt.getTime() - d.startAt.getTime()) / 60000;
      return (
        minutes >= MIN_AUCTION_DURATION_MINUTES &&
        minutes <= MAX_AUCTION_DURATION_MINUTES
      );
    },
    {
      message: "Auction duration must be between 5 and 10 minutes",
      path: ["endAt"],
    }
  )
  .refine((d) => d.minimumIncrement >= 1, {
    message: "Minimum increment must be at least 1",
    path: ["minimumIncrement"],
  });

export type CreateAuctionInput = z.infer<typeof createAuctionSchema>;

/** Convert rupee amount (major units) to integer paise (minor units). */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}
