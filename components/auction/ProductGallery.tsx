"use client";

import { useState } from "react";
import Image from "next/image";

interface ProductGalleryProps {
  images: string[];
  title: string;
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center border border-navy/10 bg-navy/5 font-mono text-xs uppercase tracking-[0.16em] text-navy/45">
        No photographs available
      </div>
    );
  }

  const safeIndex = selectedIndex < images.length ? selectedIndex : 0;
  const activeImage = images[safeIndex];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-navy/10 bg-navy/5">
        <Image
          src={activeImage}
          alt={`${title} — photograph ${safeIndex + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 58vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <div
          role="group"
          aria-label="Product photograph thumbnails"
          className="grid grid-cols-4 gap-2.5 sm:grid-cols-6"
        >
          {images.map((src, index) => {
            const active = index === safeIndex;
            return (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View photograph ${index + 1}`}
                aria-pressed={active}
                className={`relative aspect-[4/3] overflow-hidden border-2 bg-navy/5 transition cursor-pointer ${
                  active
                    ? "border-gold"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={src}
                  alt={`${title} thumbnail ${index + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
