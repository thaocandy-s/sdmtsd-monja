import { useTranslations } from "next-intl";

import Image from "next/image";

interface FooterLogoProps {
  logoUrl: string;
}

export function FooterLogo({ logoUrl }: FooterLogoProps) {
  const t = useTranslations("common");
  const tf = useTranslations("footer");

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <Image
          src={logoUrl}
          alt={t("siteName")}
          width={140}
          height={48}
          className="h-12 w-auto object-contain"
        />
        <Image
          src="/images/chyotatsu.png"
          alt="ザ・プレミアム・モルツ 神泡超達人店"
          width={96}
          height={96}
          className="h-11 w-11 object-contain"
        />
      </div>
      <p className="text-foreground-secondary text-sm">{tf("description")}</p>
    </div>
  );
}
