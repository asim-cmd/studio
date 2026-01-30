"use client";

import Image from "next/image";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";

type ProductImageGalleryProps = {
  mainImageUrl: string;
  galleryImageUrls?: string[];
  altText: string;
};

export function ProductImageGallery({
  mainImageUrl,
  galleryImageUrls = [],
  altText,
}: ProductImageGalleryProps) {
  const allImages = useMemo(() => [mainImageUrl, ...galleryImageUrls], [mainImageUrl, galleryImageUrls]);
  const [activeImage, setActiveImage] = useState(mainImageUrl);

  return (
    <div className="flex flex-col gap-4">
      <div className="aspect-square w-full relative rounded-lg overflow-hidden border">
        <Image
          key={activeImage} // Force re-render for transition
          src={activeImage}
          alt={altText}
          fill
          className="object-cover animate-in fade-in duration-300"
        />
      </div>
      {allImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {allImages.map((imgUrl, index) => (
            <button
              key={index}
              onClick={() => setActiveImage(imgUrl)}
              className={cn(
                "aspect-square w-full relative rounded-md overflow-hidden border-2 transition-colors",
                activeImage === imgUrl ? "border-primary" : "border-transparent hover:border-primary/50"
              )}
            >
              <Image
                src={imgUrl}
                alt={`${altText} thumbnail ${index + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
