"use client";

import { useTranslations } from "next-intl";
import { Star } from "lucide-react";
import { formatPriceWithTax } from "@resto-hub/utils";
import { ImagePlaceholder, LoadingImage } from "@/shared/components/LoadingImage";

export interface Drink {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  originalPrice: number | null;
  imageUrl: string | null;
  images: string[];
  isPopular: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
}

interface DrinkDetailProps {
  drink: Drink;
  taxRate: number;
}

export function DrinkDetail({ drink, taxRate }: DrinkDetailProps) {
  const t = useTranslations("drink");
  const tCommon = useTranslations("common");

  const formatPrice = (price: number) => formatPriceWithTax(price, taxRate);

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="relative aspect-square bg-background-secondary rounded-lg overflow-hidden">
        {drink.imageUrl ? (
          <LoadingImage
            src={drink.imageUrl}
            alt={drink.name}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <ImagePlaceholder />
        )}
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2 py-1 bg-gold-500/10 text-gold-400 text-xs rounded">
            {drink.category.name}
          </span>
          {drink.isPopular && (
            <span
              className="inline-flex items-center rounded-full bg-gold-500/10 p-1.5 text-gold-400"
              title={tCommon("popular")}
              aria-label={tCommon("popular")}
            >
              <Star size={14} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
            </span>
          )}
        </div>

        <h1 className="text-3xl font-jp font-bold text-foreground mb-4">{drink.name}</h1>

        {drink.description && <p className="text-foreground-secondary mb-6">{drink.description}</p>}

        <div className="flex items-baseline gap-3 mb-6">
          <span className="text-2xl font-bold text-gold-400">{formatPrice(drink.price)}</span>
          {drink.originalPrice && (
            <span className="text-lg text-foreground-tertiary line-through">
              {formatPrice(drink.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
