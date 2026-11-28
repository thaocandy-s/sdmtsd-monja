"use client";

import { useEffect } from "react";
import { LoadingImage } from "@/shared/components/LoadingImage";

interface ImageLightboxProps {
  selectedImage: string | null;
  name: string;
  onClose: () => void;
}

export function ImageLightbox({ selectedImage, name, onClose }: ImageLightboxProps) {
  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage, onClose]);

  if (!selectedImage) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black/90 flex items-center justify-center z-[60] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={name}
    >
      <div
        className="relative min-h-64 min-w-64 max-w-4xl max-h-[90vh] rounded-lg bg-background-tertiary"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white hover:text-gold-400 text-2xl"
          aria-label="Close lightbox"
        >
          &times;
        </button>
        <LoadingImage
          src={selectedImage}
          alt={name}
          width={1200}
          height={1200}
          sizes="90vw"
          skeletonClassName="rounded-lg"
          className="max-w-full max-h-[80vh] w-auto h-auto object-contain rounded-lg"
        />
      </div>
    </div>
  );
}
