import { getSupabaseAdmin, getSupabaseUrl } from "@/lib/storage/supabase";

export const PRODUCT_IMAGES_BUCKET = "product-images";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const ALLOWED_IMAGE_TYPES = Object.keys(MIME_TO_EXT);
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGES_PER_PRODUCT = 6;

export async function uploadImage(file: File, sellerId: string): Promise<string> {
  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    throw new Error("Only JPEG, PNG, and WebP images are allowed.");
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    throw new Error("Each image must be between 1 byte and 5 MB.");
  }

  const path = `${sellerId}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await getSupabaseAdmin()
    .storage.from(PRODUCT_IMAGES_BUCKET)
    .upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  return path;
}

export async function deleteImage(path: string): Promise<void> {
  if (!path || path.startsWith("/") || path.startsWith("http")) return;
  const { error } = await getSupabaseAdmin()
    .storage.from(PRODUCT_IMAGES_BUCKET)
    .remove([path]);
  if (error) {
    console.error("[storage] Failed to delete image:", path, error.message);
  }
}

export async function deleteImages(paths: string[]): Promise<void> {
  const storagePaths = paths.filter(
    (p) => Boolean(p) && !p.startsWith("/") && !p.startsWith("http")
  );
  if (storagePaths.length === 0) return;

  const { error } = await getSupabaseAdmin()
    .storage.from(PRODUCT_IMAGES_BUCKET)
    .remove(storagePaths);
  if (error) {
    console.error("[storage] Failed to delete images:", error.message);
  }
}

export function publicUrl(path: string): string {
  if (!path) return "/images/lot-chair.jpg";
  if (path.startsWith("/") || path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const baseUrl = getSupabaseUrl();
  if (!baseUrl) return "/images/lot-chair.jpg";
  return `${baseUrl.replace(/\/$/, "")}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/${path}`;
}
