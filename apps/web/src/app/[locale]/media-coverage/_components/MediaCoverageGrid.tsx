"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { MediaCoverageArticle } from "./types";
import { MediaCoverageCard } from "./MediaCoverageCard";

// Lightbox only loads when an image is clicked on the client
const ImageLightbox = dynamic(
  () => import("@/shared/components/ImageLightbox").then((m) => m.ImageLightbox),
  { ssr: false }
);

interface MediaCoverageGridProps {
  articles: MediaCoverageArticle[];
}

export function MediaCoverageGrid({ articles }: MediaCoverageGridProps) {
  const t = useTranslations("mediaCoverage");
  const [selectedArticle, setSelectedArticle] = useState<MediaCoverageArticle | null>(null);

  if (articles.length === 0) {
    return <p className="text-center text-foreground-secondary py-12">{t("noArticles")}</p>;
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => (
          <MediaCoverageCard
            key={article.id}
            article={article}
            onImageClick={() => setSelectedArticle(article)}
          />
        ))}
      </div>

      {/* Lightbox Modal */}
      <ImageLightbox
        selectedImage={selectedArticle?.imageUrl ?? null}
        name={selectedArticle?.title ?? ""}
        onClose={() => setSelectedArticle(null)}
      />
    </>
  );
}
