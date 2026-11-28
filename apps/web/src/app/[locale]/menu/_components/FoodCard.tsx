"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ImagePlaceholder, LoadingImage } from "@/shared/components/LoadingImage";
import { Food } from "./types";

interface FoodCardProps {
  food: Food;
  formatPrice: (price: number) => string;
}

export function FoodCard({ food, formatPrice }: FoodCardProps) {
  const t = useTranslations("menu");
  return (
    <Link
      href={`/menu/${food.id}`}
      className="group bg-background-secondary border border-border rounded-lg overflow-hidden hover:border-gold-500/50 transition-all flex flex-col justify-between h-full"
    >
      <div>
        <div className="relative h-48 overflow-hidden bg-[#211c15]">
          {food.imageUrl ? (
            <LoadingImage
              src={food.imageUrl}
              alt={food.name}
              backdrop
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="z-[1] object-contain p-2 drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] group-hover:scale-[1.02] transition-transform duration-300"
            />
          ) : (
            <ImagePlaceholder />
          )}
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="min-w-0 font-semibold text-foreground group-hover:text-gold-400 transition-colors">
              {food.name}
            </h3>
            <div className="flex shrink-0 items-center gap-1.5">
              {food.isPopular && (
                <span className="px-2 py-1 bg-gold-500 text-background text-xs rounded font-medium">
                  {t("popular")}
                </span>
              )}
              {food.isRecommended && (
                <span className="px-2 py-1 bg-amber-600 text-white text-xs rounded font-medium">
                  {t("recommended")}
                </span>
              )}
            </div>
          </div>
          {food.description && (
            <p className="text-sm text-foreground-secondary mt-1 line-clamp-2">
              {food.description}
            </p>
          )}
        </div>
      </div>
      <div className="px-4 pb-4 flex items-center justify-between mt-auto">
        <span className="text-gold-400 font-semibold">{formatPrice(food.price)}</span>
        <span className="text-xs text-foreground-tertiary">{food.category?.name}</span>
      </div>
    </Link>
  );
}
