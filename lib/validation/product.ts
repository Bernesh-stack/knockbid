import { z } from "zod";

export const PRODUCT_CONDITIONS = ["New", "Like New", "Good", "Fair"] as const;
export type ProductCondition = (typeof PRODUCT_CONDITIONS)[number];

export const productSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Product title must be at least 3 characters")
    .max(120, "Product title must be 120 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(10, "Please add at least 10 characters describing the item")
    .max(3000, "Description must be 3000 characters or fewer"),
  condition: z.enum(PRODUCT_CONDITIONS, {
    message: "Please select a valid condition",
  }),
  categoryId: z.string().trim().min(1, "Please select a category"),
});

export type ProductInput = z.infer<typeof productSchema>;
