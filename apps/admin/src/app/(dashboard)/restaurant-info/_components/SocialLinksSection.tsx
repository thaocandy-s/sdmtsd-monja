"use client";

import { useTranslations } from "next-intl";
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
import { RestaurantFormData } from "./types";

interface Props {
  form: RestaurantFormData;
  setForm: React.Dispatch<React.SetStateAction<RestaurantFormData>>;
}
const ICONS = [
  { key: "instagram", label: "Instagram", component: Instagram },
  { key: "facebook", label: "Facebook", component: Facebook },
  { key: "twitter", label: "X", component: Twitter },
  { key: "line", label: "LINE", component: MessageCircle },
  { key: "tiktok", label: "TikTok", component: Music2 },
  { key: "youtube", label: "YouTube", component: Youtube },
  { key: "google", label: "Google", component: Globe },
  { key: "link", label: "Link", component: LinkIcon },
];

export function SocialLinksSection({ form, setForm }: Props) {
  const t = useTranslations("restaurantInfo");
  const update = (index: number, patch: Partial<(typeof form.socialLinks)[number]>) =>
    setForm({
      ...form,
      socialLinks: form.socialLinks.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item
      ),
    });
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= form.socialLinks.length) return;
    const socialLinks = [...form.socialLinks];
    [socialLinks[index], socialLinks[target]] = [socialLinks[target], socialLinks[index]];
    setForm({
      ...form,
      socialLinks: socialLinks.map((item, sortOrder) => ({ ...item, sortOrder })),
    });
  };
  return (
    <div className="space-y-4 border-t border-border pt-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">🌐 {t("socialLinksTitle")}</h3>
        <button
          type="button"
          onClick={() =>
            setForm({
              ...form,
              socialLinks: [
                ...form.socialLinks,
                {
                  id: crypto.randomUUID(),
                  label: "",
                  url: "",
                  icon: "link",
                  sortOrder: form.socialLinks.length,
                },
              ],
            })
          }
          className="rounded border border-gold-500 px-3 py-1 text-sm text-gold-400"
        >
          + リンクを追加
        </button>
      </div>
      {form.socialLinks.map((item, index) => (
        <div
          key={item.id}
          className="grid gap-2 rounded-lg border border-border bg-background-secondary p-3 md:grid-cols-[1fr_2fr_1fr_auto]"
        >
          <input
            required
            value={item.label}
            onChange={(e) => update(index, { label: e.target.value })}
            placeholder="表示名"
            className="rounded border border-border bg-background px-3 py-2"
          />
          <input
            required
            type="url"
            value={item.url}
            onChange={(e) => update(index, { url: e.target.value })}
            placeholder="https://..."
            className="rounded border border-border bg-background px-3 py-2"
          />
          <div className="grid grid-cols-4 gap-1 rounded border border-border bg-background p-1">
            {ICONS.map(({ key, label, component: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => update(index, { icon: key })}
                title={label}
                aria-label={label}
                aria-pressed={item.icon === key}
                className={`flex min-h-9 items-center justify-center rounded ${
                  item.icon === key
                    ? "bg-gold-500 text-background"
                    : "text-foreground-secondary hover:bg-background-tertiary"
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => move(index, -1)} disabled={index === 0}>
              ↑
            </button>
            <button
              type="button"
              onClick={() => move(index, 1)}
              disabled={index === form.socialLinks.length - 1}
            >
              ↓
            </button>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  socialLinks: form.socialLinks.filter((_, itemIndex) => itemIndex !== index),
                })
              }
              className="text-red-400"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
