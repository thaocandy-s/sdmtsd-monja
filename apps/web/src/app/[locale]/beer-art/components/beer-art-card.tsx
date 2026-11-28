"use client";

import Image from "next/image";
import { Star } from "lucide-react";

export interface BeerArt {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  customerName: string | null;
  artistName: string | null;
  isPopular: boolean;
}

interface BeerArtCardProps {
  item: BeerArt;
  onClick: () => void;
}

export function BeerArtCard({ item, onClick }: BeerArtCardProps) {
  return (
    <button
      onClick={onClick}
      className="aspect-square bg-background-secondary border border-border rounded-lg overflow-hidden hover:border-gold-500/50 transition-all group relative"
    >
      <Image
        src={item.imageUrl}
        alt={item.title}
        fill
        sizes="(min-width: 768px) 25vw, 50vw"
        className="object-cover group-hover:scale-105 transition-transform duration-300"
      />
      <span className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded bg-black/60 px-2 py-1 text-left text-xs font-medium text-white backdrop-blur-sm">
        {item.title}
      </span>
      {item.isPopular && (
        <span
          role="img"
          aria-label="Popular"
          className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-black/60 text-gold-400 backdrop-blur-sm"
        >
          <Star aria-hidden="true" className="size-4 fill-current" />
        </span>
      )}
    </button>
  );
}
