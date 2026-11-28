"use client";

import {
  Facebook,
  Globe,
  Instagram,
  Link as LinkIcon,
  MessageCircle,
  Music2,
  Twitter,
  Youtube,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Restaurant } from "./types";

const icons = {
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  line: MessageCircle,
  tiktok: Music2,
  youtube: Youtube,
  google: Globe,
  link: LinkIcon,
};

export function SocialLinksSection({ restaurant }: { restaurant: Restaurant | null }) {
  const t = useTranslations("info");
  const raw = restaurant?.socialLinks;
  const links = (
    Array.isArray(raw)
      ? raw.map((item) => ({
          id: item.id || item.label,
          label: item.label,
          url: item.url,
          icon: item.icon || "link",
        }))
      : Object.entries(raw || {}).map(([icon, url]) => ({ id: icon, label: icon, url, icon }))
  ).filter((item) => item.url.trim());
  if (!links.length) return null;
  return (
    <section className="rounded-lg border border-border bg-background-secondary p-6">
      <h2 className="mb-2 text-lg font-semibold text-gold-400">{t("followUs")}</h2>
      <div className="flex flex-wrap gap-4">
        {links.map((item) => {
          const Icon = icons[item.icon as keyof typeof icons] || LinkIcon;
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-foreground-secondary hover:text-gold-400"
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
