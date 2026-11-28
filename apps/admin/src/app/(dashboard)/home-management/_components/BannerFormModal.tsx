import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { api } from "@/lib/api-client";
import { showSuccessToast, showApiErrorToast, toastMessages } from "@/lib/toast";
import { ImageUpload, uploadImage } from "@/shared/components/image-upload";
import { FormModal } from "@/shared/components/form-modal";
import { AdvancedSection, PositionField } from "@/shared/components/advanced-section";
import { FilterDropdown } from "@/shared/components/filter-dropdown";

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
}

interface BannerFormModalProps {
  isOpen: boolean;
  editingId: string | null;
  initialData: Banner | null;
  onClose: () => void;
  onDataChange: (createdId?: string) => void;
}

const PAGE_OPTIONS = [
  { label: "トップページ", value: "/" },
  { label: "お料理メニュー", value: "/menu" },
  { label: "ドリンクメニュー", value: "/drink" },
  { label: "食べ飲み放題", value: "/buffet" },
  { label: "ビール泡アート", value: "/beer-art" },
  { label: "メディア掲載一覧", value: "/media-coverage" },
  { label: "型抜きチャレンジ", value: "/challenge" },
  { label: "観光ガイド", value: "/tourist" },
  { label: "よくある質問", value: "/faq" },
  { label: "店舗情報", value: "/info" },
  { label: "カスタムURLを入力", value: "custom" },
];

export function BannerFormModal({
  isOpen,
  editingId,
  initialData,
  onClose,
  onDataChange,
}: BannerFormModalProps) {
  const t = useTranslations("homeManagement");
  const tc = useTranslations("common");

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [ctaUrlPreset, setCtaUrlPreset] = useState("");
  const [customCtaUrl, setCustomCtaUrl] = useState("");
  const [position, setPosition] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setImageFile(null);
      setError("");
      if (editingId && initialData) {
        setTitle(initialData.title);
        setSubtitle(initialData.subtitle || "");
        setImageUrl(initialData.imageUrl);
        setCtaLabel(initialData.ctaLabel || "");

        const currentUrl = initialData.ctaUrl || "";
        setCtaUrl(currentUrl);

        const isPreset = PAGE_OPTIONS.some(
          (opt) => opt.value === currentUrl && opt.value !== "custom"
        );

        if (isPreset) {
          setCtaUrlPreset(currentUrl);
          setCustomCtaUrl("");
        } else if (currentUrl) {
          setCtaUrlPreset("custom");
          setCustomCtaUrl(currentUrl);
        } else {
          setCtaUrlPreset("");
          setCustomCtaUrl("");
        }

        setPosition("");
        setIsActive(initialData.isActive);
      } else {
        setTitle("");
        setSubtitle("");
        setImageUrl("");
        setCtaLabel("");
        setCtaUrl("");
        setCtaUrlPreset("");
        setCustomCtaUrl("");
        setPosition("");
        setIsActive(true);
      }
    }
  }, [editingId, initialData, isOpen]);

  const handlePresetChange = (value: string) => {
    setCtaUrlPreset(value);
    if (value === "custom") {
      setCtaUrl(customCtaUrl);
    } else {
      setCtaUrl(value);
    }
  };

  const handleCustomUrlChange = (value: string) => {
    setCustomCtaUrl(value);
    setCtaUrl(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl && !imageFile) {
      setError(tc("imageRequired"));
      return;
    }
    setIsSaving(true);
    setError("");
    try {
      let finalImageUrl = imageUrl;
      if (imageFile) {
        finalImageUrl = await uploadImage(imageFile, "banners");
      }

      const data = {
        title: title.trim(),
        subtitle: subtitle || null,
        imageUrl: finalImageUrl,
        position,
        isActive,
        ctaLabel: ctaLabel.trim() || null,
        ctaUrl: ctaUrl.trim() || null,
      };

      if (editingId) {
        await api.put(`/api/banners/${editingId}`, data);
        onDataChange();
      } else {
        const created = await api.post<{ data: { id: string } }>("/api/banners", data);
        onDataChange(created.data.id);
      }

      showSuccessToast(editingId ? tc("saved") : tc("created"));
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "保存に失敗しました");
      showApiErrorToast(err, toastMessages.saveFailed);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormModal
      isOpen={isOpen}
      title={editingId ? t("editBanner") : t("addBanner")}
      onClose={onClose}
      onSubmit={handleSubmit}
      error={error}
      isSaving={isSaving}
      showFooter={false}
      overlayClassName="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      contentClassName="bg-background-secondary border border-border w-full max-w-lg rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      formClassName="p-6 space-y-4 overflow-y-auto flex-1"
      headerClassName="p-6 border-b border-border flex items-center justify-between"
      closeButtonClassName="text-foreground-secondary hover:text-foreground"
      footer={
        <div className="shrink-0 flex justify-end gap-3 pt-4 px-6 pb-6 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 border border-border text-foreground rounded-lg hover:bg-background-tertiary transition-colors"
          >
            {tc("cancel")}
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2 bg-gold-500 text-background font-semibold rounded-lg hover:bg-gold-600 transition-colors disabled:opacity-50"
          >
            {isSaving ? tc("saving") : tc("save")}
          </button>
        </div>
      }
    >
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">{t("bannerTitle")}</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:border-gold-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-1">
          {t("bannerSubtitle")}
        </label>
        <input
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:border-gold-500"
        />
      </div>

      <ImageUpload
        label={t("bannerImage")}
        required
        value={imageUrl}
        onChange={(url, file) => {
          setImageUrl(url);
          setImageFile(file || null);
        }}
        folder="banners"
      />

      {/* CTA Button Settings for this Banner */}
      <div className="border-t border-border/60 pt-3 space-y-3">
        <h4 className="text-xs font-semibold text-gold-400 font-jp uppercase tracking-wider">
          CTAボタン設定（任意）
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              ボタンテキスト (Button Text)
            </label>
            <input
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-gold-500"
              placeholder="例: ネット予約はこちら"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              ボタンリンク (Button URL)
            </label>
            <FilterDropdown
              value={ctaUrlPreset}
              onChange={handlePresetChange}
              ariaLabel="CTAボタンリンク"
              options={[{ value: "", label: "-- 選択しない（空欄） --" }, ...PAGE_OPTIONS]}
              className="w-full"
              triggerClassName="min-h-10 rounded-lg bg-background px-3 py-2 text-sm sm:w-full sm:min-w-0"
            />
            {ctaUrlPreset === "custom" && (
              <input
                type="text"
                value={customCtaUrl}
                onChange={(e) => handleCustomUrlChange(e.target.value)}
                className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-gold-500 mt-2"
                placeholder="https://www.google.com/"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="rounded border-border text-gold-500 focus:ring-gold-500 bg-background"
          />
          <span className="text-sm font-medium text-foreground">{t("bannerStatus")}</span>
        </label>
      </div>

      <AdvancedSection title={tc("advancedOptions")}>
        <PositionField
          value={position}
          onChange={setPosition}
          label={tc("positionLabel")}
          hint={tc("positionHint")}
        />
      </AdvancedSection>
    </FormModal>
  );
}
