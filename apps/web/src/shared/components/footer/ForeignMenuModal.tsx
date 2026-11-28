"use client";

import { useTranslations } from "next-intl";
import { MenuGalleryModal } from "@/shared/components/MenuGalleryModal";

interface ForeignMenuModalProps {
  images: string[];
  logoUrl?: string | null;
}

export function ForeignMenuModal({ images, logoUrl }: ForeignMenuModalProps) {
  const tf = useTranslations("footer");

  return (
    <MenuGalleryModal
      images={images}
      logoUrl={logoUrl}
      title={tf("foreignMenu")}
      description={tf("foreignMenuDescription")}
      triggerLabel={tf("foreignMenu")}
      closeLabel={tf("closeForeignMenu")}
      variant="footer"
    />
  );
}
