"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ProductFormState } from "@/app/seller/products/new/actions";
import { DeleteProductButton } from "@/components/seller/delete-product-button";
import { PRODUCT_CONDITIONS } from "@/lib/validation/product";

export interface CategoryOption {
  id: string;
  name: string;
}

export interface ExistingImageItem {
  path: string;
  url: string;
}

interface ProductFormProps {
  mode: "create" | "edit";
  action: (
    prevState: ProductFormState,
    formData: FormData
  ) => Promise<ProductFormState>;
  categories: CategoryOption[];
  storageReady: boolean;
  productId?: string;
  initialValues?: {
    title: string;
    description: string;
    condition: string;
    categoryId: string;
  };
  initialImages?: ExistingImageItem[];
}

interface NewPreviewItem {
  file: File;
  previewUrl: string;
}

const initialState: ProductFormState = {};
const MAX_IMAGES = 6;
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function ProductForm({
  mode,
  action,
  categories,
  storageReady,
  productId,
  initialValues,
  initialImages = [],
}: ProductFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [existingImages, setExistingImages] =
    useState<ExistingImageItem[]>(initialImages);
  const [newPreviews, setNewPreviews] = useState<NewPreviewItem[]>([]);
  const [clientImageError, setClientImageError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      newPreviews.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncInputFiles = (items: NewPreviewItem[]) => {
    const input = fileInputRef.current;
    if (!input) return;
    const dt = new DataTransfer();
    items.forEach((item) => dt.items.add(item.file));
    input.files = dt.files;
  };

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setClientImageError(null);

    const remaining = MAX_IMAGES - existingImages.length - newPreviews.length;
    if (remaining <= 0) {
      setClientImageError(`You can upload up to ${MAX_IMAGES} photographs.`);
      return;
    }

    const accepted: NewPreviewItem[] = [];
    for (const file of Array.from(fileList)) {
      if (accepted.length >= remaining) {
        setClientImageError(`Only the first ${MAX_IMAGES} photographs were kept.`);
        break;
      }
      if (!ALLOWED_TYPES.has(file.type)) {
        setClientImageError("Only JPEG, PNG, and WebP images are allowed.");
        continue;
      }
      if (file.size > MAX_BYTES) {
        setClientImageError(`"${file.name}" exceeds the 5 MB limit.`);
        continue;
      }
      accepted.push({
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (accepted.length > 0) {
      const next = [...newPreviews, ...accepted];
      setNewPreviews(next);
      syncInputFiles(next);
    }
  };

  const removeNewImage = (index: number) => {
    const target = newPreviews[index];
    if (target) URL.revokeObjectURL(target.previewUrl);
    const next = newPreviews.filter((_, i) => i !== index);
    setNewPreviews(next);
    syncInputFiles(next);
  };

  const removeExistingImage = (path: string) => {
    setExistingImages((prev) => prev.filter((item) => item.path !== path));
  };

  const setCoverExisting = (index: number) => {
    setExistingImages((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(index, 1);
      return [chosen, ...copy];
    });
  };

  const moveExistingUp = (index: number) => {
    if (index <= 0) return;
    setExistingImages((prev) => {
      const copy = [...prev];
      [copy[index - 1], copy[index]] = [copy[index], copy[index - 1]];
      return copy;
    });
  };

  const totalCount = existingImages.length + newPreviews.length;
  const coverUrl =
    existingImages[0]?.url ?? newPreviews[0]?.previewUrl ?? null;

  const titleValue = state.values?.title ?? initialValues?.title ?? "";
  const descriptionValue =
    state.values?.description ?? initialValues?.description ?? "";
  const conditionValue =
    state.values?.condition ?? initialValues?.condition ?? "";
  const categoryValue =
    state.values?.categoryId ?? initialValues?.categoryId ?? "";

  return (
    <form action={formAction} noValidate className="space-y-8">
      {/* Keep ordered list of surviving existing storage paths */}
      {existingImages.map((img) => (
        <input
          key={img.path}
          type="hidden"
          name="existingImages"
          value={img.path}
        />
      ))}

      {!storageReady && (
        <div
          role="status"
          className="border border-gold/50 bg-gold/10 px-4 py-3 font-sans text-xs text-navy"
        >
          <strong className="font-semibold">Storage setup needed:</strong> Add{" "}
          <code className="bg-navy/5 px-1 py-0.5 font-mono text-[11px]">
            SUPABASE_SERVICE_ROLE_KEY
          </code>{" "}
          to <code className="font-mono text-[11px]">.env.local</code> and
          restart the dev server to enable live image uploads to{" "}
          <code className="font-mono text-[11px]">product-images</code>.
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="border border-rose-800/30 bg-rose-900/5 px-4 py-3 font-sans text-xs text-rose-900"
        >
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left column: Identity + Description */}
        <div className="space-y-8 lg:col-span-7">
          {/* 01 Object Identity */}
          <section className="space-y-5">
            <h2 className="border-b border-navy/10 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-navy/55">
              01 · Object Identity
            </h2>

            <div>
              <label
                htmlFor="title"
                className="mb-2 block font-sans text-xs font-medium text-navy/85"
              >
                Product title
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                disabled={isPending}
                defaultValue={titleValue}
                aria-invalid={Boolean(state.fieldErrors?.title?.length)}
                placeholder="e.g. Thorens TD-160 Walnut Turntable (1974)"
                className="w-full border border-navy/20 bg-white px-4 py-2.5 font-sans text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:opacity-60 transition"
              />
              {state.fieldErrors?.title && (
                <p className="mt-1.5 font-sans text-xs text-rose-800">
                  {state.fieldErrors.title[0]}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="categoryId"
                  className="mb-2 block font-sans text-xs font-medium text-navy/85"
                >
                  Category
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  required
                  disabled={isPending}
                  defaultValue={categoryValue}
                  aria-invalid={Boolean(state.fieldErrors?.categoryId?.length)}
                  className="w-full border border-navy/20 bg-white px-3.5 py-2.5 font-sans text-sm text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:opacity-60 transition"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {categories.length === 0 && (
                  <p className="mt-1.5 font-sans text-[11px] text-amber-800">
                    No categories found in database yet.
                  </p>
                )}
                {state.fieldErrors?.categoryId && (
                  <p className="mt-1.5 font-sans text-xs text-rose-800">
                    {state.fieldErrors.categoryId[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="condition"
                  className="mb-2 block font-sans text-xs font-medium text-navy/85"
                >
                  Condition
                </label>
                <select
                  id="condition"
                  name="condition"
                  required
                  disabled={isPending}
                  defaultValue={conditionValue}
                  aria-invalid={Boolean(state.fieldErrors?.condition?.length)}
                  className="w-full border border-navy/20 bg-white px-3.5 py-2.5 font-sans text-sm text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:opacity-60 transition"
                >
                  <option value="">Select condition</option>
                  {PRODUCT_CONDITIONS.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
                {state.fieldErrors?.condition && (
                  <p className="mt-1.5 font-sans text-xs text-rose-800">
                    {state.fieldErrors.condition[0]}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* 02 Catalogue Description */}
          <section className="space-y-4">
            <h2 className="border-b border-navy/10 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-navy/55">
              02 · Catalogue Description
            </h2>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block font-sans text-xs font-medium text-navy/85"
              >
                Full description &amp; provenance
              </label>
              <textarea
                id="description"
                name="description"
                rows={7}
                required
                disabled={isPending}
                defaultValue={descriptionValue}
                aria-invalid={Boolean(state.fieldErrors?.description?.length)}
                placeholder="Describe maker, year, serial markings, mechanical condition, and any included accessories..."
                className="w-full resize-y border border-navy/20 bg-white px-4 py-3 font-sans text-sm leading-relaxed text-navy placeholder:text-navy/40 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20 disabled:opacity-60 transition"
              />
              <p className="mt-1.5 font-sans text-[11px] text-navy/55">
                Include honest notes on wear, servicing history, and dimensions
                so bidders can evaluate accurately.
              </p>
              {state.fieldErrors?.description && (
                <p className="mt-1.5 font-sans text-xs text-rose-800">
                  {state.fieldErrors.description[0]}
                </p>
              )}
            </div>
          </section>

          {/* Form Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-navy/10 pt-5">
            <div className="flex items-center gap-4">
              <Link
                href="/seller/products"
                className="font-sans text-xs font-medium text-navy/70 hover:text-navy transition"
              >
                Cancel
              </Link>
              {mode === "edit" && productId && (
                <DeleteProductButton
                  productId={productId}
                  productTitle={initialValues?.title ?? "this product"}
                  redirectOnDelete
                />
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={isPending}
                className="bg-gold px-6 py-2.5 font-sans text-xs font-semibold text-navy hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 transition cursor-pointer"
              >
                {isPending
                  ? mode === "create"
                    ? "Saving product..."
                    : "Saving changes..."
                  : mode === "create"
                    ? "Save product"
                    : "Save changes"}
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Photographs */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-navy/10 pb-2">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-navy/55">
              03 · {mode === "edit" ? "Existing Photographs" : "Object Photographs"}
            </h2>
            <span className="font-mono text-[10px] tabular-nums text-navy/50">
              {totalCount} of {MAX_IMAGES}
            </span>
          </div>

          {/* Cover preview on edit */}
          {coverUrl && (
            <div className="overflow-hidden border border-navy/10 bg-navy/5">
              {/* Using img so blob: preview URLs and Storage URLs both render cleanly */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverUrl}
                alt="Cover preview"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          )}

          {/* Hidden real file input driven by dropzone / button */}
          <input
            ref={fileInputRef}
            id="images"
            name="images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={isPending}
            onChange={(e) => addFiles(e.target.files)}
            className="sr-only"
          />

          {/* Existing image list (edit mode) */}
          {existingImages.length > 0 && (
            <ul className="space-y-2.5">
              {existingImages.map((img, idx) => (
                <li
                  key={img.path}
                  className="flex items-center justify-between gap-3 border border-navy/15 bg-white p-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={`Product photo ${idx + 1}`}
                      className="h-11 w-14 shrink-0 object-cover bg-navy/5"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-sans text-xs font-medium text-navy">
                        Image #{idx + 1}
                      </p>
                      <p className="font-sans text-[11px] text-navy/55">
                        {idx === 0 ? "Cover" : "Gallery"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[11px] font-sans">
                    {idx > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => setCoverExisting(idx)}
                          className="font-medium text-teal hover:text-navy cursor-pointer"
                        >
                          Set cover
                        </button>
                        <button
                          type="button"
                          onClick={() => moveExistingUp(idx)}
                          aria-label="Move image up"
                          className="border border-navy/15 px-1.5 py-0.5 text-navy/70 hover:text-navy cursor-pointer"
                        >
                          ↑
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => removeExistingImage(img.path)}
                      className="font-medium text-rose-800 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* New upload previews */}
          {newPreviews.length > 0 && (
            <div className="grid grid-cols-3 gap-2.5">
              {newPreviews.map((item, idx) => (
                <div
                  key={item.previewUrl}
                  className="group relative aspect-square overflow-hidden border border-navy/15 bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewImage(idx)}
                    aria-label={`Remove ${item.file.name}`}
                    className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center bg-navy/85 text-xs text-ivory hover:bg-rose-800 transition cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload dropzone */}
          {totalCount < MAX_IMAGES && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                addFiles(e.dataTransfer.files);
              }}
              className={`border border-dashed px-6 py-8 text-center transition ${
                isDragging
                  ? "border-teal bg-teal/5"
                  : "border-navy/20 bg-white/75"
              }`}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="mx-auto mb-3 text-navy/50"
              >
                <rect width="18" height="18" x="3" y="3" rx="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
              <p className="font-sans text-xs font-medium text-navy">
                {mode === "edit"
                  ? "Add more photographs"
                  : "Drop object photographs here"}
              </p>
              <p className="mt-1 font-sans text-[11px] text-navy/55">
                JPEG, PNG or WebP, up to 5 MB per image.
              </p>
              <button
                type="button"
                disabled={isPending}
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 border border-navy/25 bg-white px-4 py-2 font-sans text-xs font-semibold text-navy hover:border-navy/60 transition cursor-pointer disabled:opacity-60"
              >
                Choose files
              </button>
            </div>
          )}

          {(clientImageError || state.fieldErrors?.images) && (
            <p role="alert" className="font-sans text-xs text-rose-800">
              {clientImageError ?? state.fieldErrors?.images?.[0]}
            </p>
          )}
        </aside>
      </div>
    </form>
  );
}
