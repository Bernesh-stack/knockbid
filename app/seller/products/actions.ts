"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/(auth)/auth";
import { prisma } from "@/lib/db/prisma";
import { isStorageConfigured } from "@/lib/storage/supabase";
import { productSchema } from "@/lib/validation/product";
import {
  deleteProduct,
  getOwnedProduct,
  updateProduct,
} from "@/services/product.service";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_PRODUCT,
  deleteImages,
  uploadImage,
} from "@/services/storage.service";
import type { ProductFormState } from "@/app/seller/products/new/actions";

export async function updateProductAction(
  productId: string,
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  let existing;
  try {
    existing = await getOwnedProduct(productId, session.user.id);
  } catch {
    return { error: "Product not found or you do not have permission to edit it." };
  }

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

  // Ordered list of existing paths kept by the user
  const keptPaths = formData
    .getAll("existingImages")
    .map((entry) => String(entry))
    .filter((p) => existing.imagePaths.includes(p));

  const removedPaths = existing.imagePaths.filter((p) => !keptPaths.includes(p));

  const newFiles = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (keptPaths.length + newFiles.length === 0) {
    return {
      fieldErrors: { images: ["At least one product photograph is required."] },
      values: rawValues,
    };
  }

  if (keptPaths.length + newFiles.length > MAX_IMAGES_PER_PRODUCT) {
    return {
      fieldErrors: {
        images: [`You can have up to ${MAX_IMAGES_PER_PRODUCT} photographs.`],
      },
      values: rawValues,
    };
  }

  for (const file of newFiles) {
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

  if (newFiles.length > 0 && !isStorageConfigured()) {
    return {
      error:
        "Supabase Storage uploads are not configured yet. Add SUPABASE_SERVICE_ROLE_KEY to .env.local to upload new images.",
      values: rawValues,
    };
  }

  const uploadedPaths: string[] = [];
  try {
    for (const file of newFiles) {
      uploadedPaths.push(await uploadImage(file, session.user.id));
    }

    await updateProduct(productId, session.user.id, {
      title: parsed.data.title,
      description: parsed.data.description,
      condition: parsed.data.condition,
      categoryId: parsed.data.categoryId,
      imagePaths: [...keptPaths, ...uploadedPaths],
    });
  } catch (error) {
    if (uploadedPaths.length > 0) {
      await deleteImages(uploadedPaths).catch(() => {});
    }
    console.error("[updateProductAction]", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not update your product right now. Please try again.",
      values: rawValues,
    };
  }

  if (removedPaths.length > 0 && isStorageConfigured()) {
    await deleteImages(removedPaths).catch(() => {});
  }

  revalidatePath("/seller");
  revalidatePath("/seller/products");
  revalidatePath(`/seller/products/${productId}/edit`);
  redirect("/seller/products?toast=updated");
}

export async function deleteProductAction(
  productId: string
): Promise<{ error?: string }> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  let deleted;
  try {
    deleted = await deleteProduct(productId, session.user.id);
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not delete this product.",
    };
  }

  if (deleted.imagePaths.length > 0 && isStorageConfigured()) {
    await deleteImages(deleted.imagePaths).catch(() => {});
  }

  revalidatePath("/seller");
  revalidatePath("/seller/products");
  return {};
}
