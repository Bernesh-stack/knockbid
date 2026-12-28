"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/(auth)/auth";
import { prisma } from "@/lib/db/prisma";
import { isStorageConfigured } from "@/lib/storage/supabase";
import { productSchema } from "@/lib/validation/product";
import { createProduct } from "@/services/product.service";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_PRODUCT,
  deleteImages,
  uploadImage,
} from "@/services/storage.service";

export type ProductFormState = {
  error?: string;
  fieldErrors?: {
    title?: string[];
    description?: string[];
    condition?: string[];
    categoryId?: string[];
    images?: string[];
  };
  values?: {
    title?: string;
    description?: string;
    condition?: string;
    categoryId?: string;
  };
};

export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const rawValues = {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    condition: String(formData.get("condition") ?? ""),
    categoryId: String(formData.get("categoryId") ?? ""),
  };

  const parsed = productSchema.safeParse(rawValues);
  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: rawValues,
    };
  }

  const rawFiles = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (rawFiles.length === 0) {
    return {
      fieldErrors: { images: ["At least one product photograph is required."] },
      values: rawValues,
    };
  }

  if (rawFiles.length > MAX_IMAGES_PER_PRODUCT) {
    return {
      fieldErrors: {
        images: [`You can upload up to ${MAX_IMAGES_PER_PRODUCT} photographs.`],
      },
      values: rawValues,
    };
  }

  for (const file of rawFiles) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return {
        fieldErrors: {
          images: ["Only JPEG, PNG, and WebP images are allowed."],
        },
        values: rawValues,
      };
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return {
        fieldErrors: { images: ["Each image must be under 5 MB."] },
        values: rawValues,
      };
    }
  }

  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
    select: { id: true },
  });
  if (!category) {
    return {
      fieldErrors: { categoryId: ["Selected category was not found."] },
      values: rawValues,
    };
  }

  if (!isStorageConfigured()) {
    return {
      error:
        "Supabase Storage uploads are not configured yet. Add SUPABASE_SERVICE_ROLE_KEY to .env.local and restart the dev server.",
      values: rawValues,
    };
  }

  const uploadedPaths: string[] = [];
  try {
    for (const file of rawFiles) {
      const path = await uploadImage(file, session.user.id);
      uploadedPaths.push(path);
    }

    await createProduct(session.user.id, {
      title: parsed.data.title,
      description: parsed.data.description,
      condition: parsed.data.condition,
      categoryId: parsed.data.categoryId,
      imagePaths: uploadedPaths,
    });
  } catch (error) {
    if (uploadedPaths.length > 0) {
      await deleteImages(uploadedPaths).catch(() => {});
    }
    console.error("[createProductAction]", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not save your product right now. Please try again.",
      values: rawValues,
    };
  }

  revalidatePath("/seller");
  revalidatePath("/seller/products");
  redirect("/seller/products?toast=created");
}
