"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ImageUpload } from "@/shared/components/image-upload";
import { getYouTubeEmbedUrl } from "@resto-hub/utils";
import { RestaurantFormData } from "./types";

interface MonjaSectionProps {
  form: RestaurantFormData;
  setForm: React.Dispatch<React.SetStateAction<RestaurantFormData>>;
  onImageFileChange: (file: File | null) => void;
  onVideoFileChange: (file: File | null) => void;
}

export function MonjaSection({
  form,
  setForm,
  onImageFileChange,
  onVideoFileChange,
}: MonjaSectionProps) {
  const t = useTranslations("restaurantInfo");
  const inputRef = useRef<HTMLInputElement>(null);
  const [videoName, setVideoName] = useState("");
  const youtubeEmbedUrl = getYouTubeEmbedUrl(form.monjaVideoUrl);

  return (
    <section className="space-y-4 border-t border-border pt-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground">{t("monjaTitle")}</h3>
        <p className="mt-1 text-sm text-foreground-secondary">{t("monjaHint")}</p>
      </div>

      <label className="flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          checked={form.showMonjaSection}
          onChange={(event) => setForm({ ...form, showMonjaSection: event.target.checked })}
          className="rounded border-border"
        />
        <span className="text-sm text-foreground">{t("showMonjaSection")}</span>
      </label>

      <ImageUpload
        value={form.monjaImageUrl}
        onChange={(url, file) => {
          setForm({ ...form, monjaImageUrl: url });
          onImageFileChange(file || null);
        }}
        label={t("monjaImage")}
        folder="restaurant/monja"
      />

      <div>
        <label className="mb-1 block text-sm text-foreground-secondary">{t("monjaVideo")}</label>
        {youtubeEmbedUrl ? (
          <iframe
            src={youtubeEmbedUrl}
            title={t("monjaVideo")}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="mb-2 aspect-video w-full rounded-lg bg-black"
          />
        ) : form.monjaVideoUrl ? (
          <video
            controls
            src={form.monjaVideoUrl}
            className="mb-2 aspect-video w-full rounded-lg bg-black object-contain"
          />
        ) : null}
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            setVideoName(file.name);
            setForm({ ...form, monjaVideoUrl: URL.createObjectURL(file) });
            onVideoFileChange(file);
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-lg border-2 border-dashed border-border p-4 text-sm text-foreground-secondary transition-colors hover:border-gold-500/60"
        >
          {videoName || t("monjaVideoUpload")}
        </button>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xs text-foreground-tertiary">{t("monjaVideoUrl")}</span>
          <input
            type="url"
            value={form.monjaVideoUrl.startsWith("blob:") ? "" : form.monjaVideoUrl}
            onChange={(event) => {
              setVideoName("");
              onVideoFileChange(null);
              setForm({ ...form, monjaVideoUrl: event.target.value });
            }}
            placeholder="YouTube URL or https://.../video.mp4"
            className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground focus:border-gold-500 focus:outline-none"
          />
        </div>
      </div>
    </section>
  );
}
