"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Phone } from "lucide-react";
import { formatPriceWithTax } from "@resto-hub/utils";
import { BuffetCourse } from "./buffet-course-card";
import { ImagePlaceholder, LoadingImage } from "@/shared/components/LoadingImage";

interface BuffetDetailContentProps {
  course: BuffetCourse;
  phone: string;
  taxRate: number;
}

export function BuffetDetailContent({ course, phone, taxRate }: BuffetDetailContentProps) {
  const t = useTranslations("buffet");
  const tCommon = useTranslations("common");

  const formatPrice = (price: number) => formatPriceWithTax(price, taxRate);

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <Link
        href="/buffet"
        className="inline-flex items-center text-gold-400 hover:text-gold-300 mb-6"
      >
        &larr; {t("backToList")}
      </Link>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="relative aspect-square bg-background-secondary rounded-lg overflow-hidden">
          {course.imageUrl ? (
            <LoadingImage
              src={course.imageUrl}
              alt={course.name}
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
          {course.isPopular && (
            <span className="inline-block px-2 py-1 bg-red-500/10 text-red-400 text-xs rounded mb-2">
              {tCommon("popular")}
            </span>
          )}

          <h1 className="text-3xl font-jp font-bold text-gold-400 mb-4">{course.name}</h1>

          {course.description && (
            <p className="text-foreground-secondary mb-6">{course.description}</p>
          )}

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-2xl font-bold text-gold-400">{formatPrice(course.price)}</span>
            <span className="text-foreground-secondary">{t("perPerson")}</span>
          </div>

          <div className="space-y-4 mb-6">
            <div className="flex items-center gap-3 p-3 bg-background-tertiary rounded-lg">
              <span className="text-foreground-secondary">{t("duration")}:</span>
              <span className="font-medium">
                {t("durationValue", { duration: course.duration })}
              </span>
            </div>
          </div>

          {course.isAllMenu ? (
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">{t("includes")}</h3>
              <p className="flex items-center gap-2 text-foreground-secondary">
                <span className="w-1.5 h-1.5 bg-gold-400 rounded-full" />
                {t("allMenu")}
              </p>
            </div>
          ) : (
            course.includes.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-3">{t("includes")}</h3>
                <ul className="space-y-2">
                  {course.includes.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-foreground-secondary">
                      <span className="w-1.5 h-1.5 bg-gold-400 rounded-full" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}

          {course.notes && (
            <div className="mt-6 space-y-1.5">
              {course.notes
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line, index) => (
                  <p key={index} className="text-sm text-foreground-secondary">
                    ※ {line}
                  </p>
                ))}
            </div>
          )}

          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-2 mt-8 bg-gold-500 hover:bg-gold-600 text-background font-semibold px-6 py-3 rounded-md transition-colors"
          >
            <Phone className="h-4 w-4" />
            {tCommon("phoneCall")}
          </a>
        </div>
      </div>
    </main>
  );
}
