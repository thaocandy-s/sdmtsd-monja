"use client";

import { ImagePlaceholder, LoadingImage } from "@/shared/components/LoadingImage";

interface FoodDetailImageProps {
  imageUrl: string | null;
  name: string;
}

export function FoodDetailImage({ imageUrl, name }: FoodDetailImageProps) {
  return (
    <div className="relative aspect-square bg-background-secondary rounded-lg overflow-hidden">
      {imageUrl ? (
        <LoadingImage
          src={imageUrl}
          alt={name}
          fill
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      ) : (
        <ImagePlaceholder />
      )}
    </div>
  );
}
