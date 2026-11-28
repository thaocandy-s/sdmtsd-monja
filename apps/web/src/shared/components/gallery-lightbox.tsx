"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export interface GalleryItem {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  meta?: string | null;
}

export function GalleryLightbox({ items }: { items: GalleryItem[] }) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (!selected) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [selected]);

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-xl border border-border bg-background-secondary"
          >
            <button
              type="button"
              onClick={() => setSelected(item)}
              className="relative block aspect-[4/3] w-full"
            >
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 33vw"
              />
            </button>
            <div className="p-4">
              <h2 className="font-jp text-lg font-bold text-foreground">{item.title}</h2>
              {item.meta && <p className="mt-1 text-xs text-gold-400">{item.meta}</p>}
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-foreground-secondary">
                {item.description}
              </p>
            </div>
          </article>
        ))}
      </div>
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative h-[85vh] w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={selected.imageUrl}
              alt={selected.title}
              fill
              className="object-contain"
              sizes="100vw"
              priority
            />
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close"
              className="absolute right-0 top-0 rounded-full bg-black/70 px-4 py-2 text-2xl text-white"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}
