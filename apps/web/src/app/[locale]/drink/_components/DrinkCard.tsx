"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Star } from "lucide-react";
import { Drink } from "./types";
import { ImagePlaceholder, LoadingImage } from "@/shared/components/LoadingImage";

interface DrinkCardProps {
  drink: Drink;
  formatPrice: (price: number) => string;
}

export function DrinkCard({ drink, formatPrice }: DrinkCardProps) {
  const tCommon = useTranslations("common");

  return (
    <Link
      href={`/drink/${drink.id}`}
      className="group bg-background-secondary border border-border rounded-lg overflow-hidden hover:border-gold-500/50 transition-all flex flex-col justify-between h-full"
    >
      <div>
        <div className="relative h-48 bg-background-tertiary">
          {drink.imageUrl ? (
            <LoadingImage
              src={drink.imageUrl}
              alt={drink.name}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <ImagePlaceholder />
          )}
          {drink.isPopular && (
            <span
              className="absolute top-2 right-2 rounded-full bg-background/85 p-1.5 text-gold-400"
              title={tCommon("popular")}
              aria-label={tCommon("popular")}
            >
              <Star size={14} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-foreground group-hover:text-gold-400 transition-colors">
            {drink.name}
          </h3>
          {drink.description && (
            <p className="text-sm text-foreground-secondary mt-1 line-clamp-2">
              {drink.description}
            </p>
          )}
        </div>
      </div>
      <div className="px-4 pb-4 flex items-center justify-between mt-auto">
        <span className="text-gold-400 font-semibold">{formatPrice(drink.price)}</span>
      </div>
    </Link>
  );
}
