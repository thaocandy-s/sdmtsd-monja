import { useTranslations } from "next-intl";
import { ImageUpload } from "@/shared/components/image-upload";
import { FormModal } from "@/shared/components/form-modal";
import { AdvancedSection, PositionField } from "@/shared/components/advanced-section";
import { ArticleFormData, CATEGORY_OPTIONS } from "./types";
import {
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@resto-hub/ui";

interface MediaCoverageFormModalProps {
  isOpen: boolean;
  editingId: string | null;
  form: ArticleFormData;
  setForm: React.Dispatch<React.SetStateAction<ArticleFormData>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
  isSaving: boolean;
  error?: string;
}

export function MediaCoverageFormModal({
  isOpen,
  editingId,
  form,
  setForm,
  onClose,
  onSubmit,
  imageFile,
  setImageFile,
  isSaving,
  error,
}: MediaCoverageFormModalProps) {
  const t = useTranslations("mediaCoverage");
  const tc = useTranslations("common");

  return (
    <FormModal
      isOpen={isOpen}
      title={editingId ? t("editArticle") : t("addArticle")}
      onClose={onClose}
      onSubmit={onSubmit}
      error={error}
      isSaving={isSaving}
      submitLabel={editingId ? tc("save") : tc("add")}
      overlayClassName="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-hidden"
      contentClassName="bg-background-secondary border border-border rounded-lg p-6 max-w-lg w-full max-h-[calc(100vh-2rem)] overflow-hidden flex flex-col"
      headerClassName="shrink-0 flex items-center justify-between pb-4 mb-4 border-b border-border"
      scrollBody
      bodyClassName="space-y-4 pr-2"
      formClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      footerClassName="shrink-0 flex gap-3 pt-4 mt-4 border-t border-border"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-foreground-secondary mb-1">
            {t("publishedDateLabel")} <span className="text-red-400">*</span>
          </label>
          <DatePicker
            value={form.publishedAt}
            onChange={(publishedAt) => setForm({ ...form, publishedAt })}
            required
          />
        </div>
        <div>
          <label className="block text-sm text-foreground-secondary mb-1">
            {t("mediaNameLabel")} <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={form.mediaName}
            onChange={(e) => setForm({ ...form, mediaName: e.target.value })}
            required
            className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-gold-500"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("titleLabel")} <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-gold-500"
        />
      </div>
      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("descriptionLabel")}
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-gold-500"
        />
      </div>
      <ImageUpload
        value={form.imageUrl}
        onChange={(url, file) => {
          setForm({ ...form, imageUrl: url });
          setImageFile(file || null);
        }}
        label={t("thumbnailLabel")}
        folder="media-coverage"
      />
      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("externalUrlLabel")} <span className="text-red-400">*</span>
        </label>
        <input
          type="url"
          value={form.externalUrl}
          onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
          required
          placeholder="https://"
          className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-gold-500"
        />
      </div>
      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("categoryLabel")} <span className="text-red-400">*</span>
        </label>
        <Select
          value={form.category || "__empty"}
          onValueChange={(value) =>
            setForm({
              ...form,
              category: value === "__empty" ? "" : (value as ArticleFormData["category"]),
            })
          }
          required
        >
          <SelectTrigger className="w-full h-10 bg-background border-border px-4">
            <SelectValue placeholder={t("selectCategory")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__empty">{t("selectCategory")}</SelectItem>
            {CATEGORY_OPTIONS.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {t(`category.${cat}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={form.isFeatured}
          onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
          className="rounded border-border"
        />
        <span className="text-sm text-foreground">{t("featuredLabel")}</span>
      </label>
      {form.isFeatured && (
        <p className="text-xs text-foreground-tertiary -mt-2">{t("featuredHint")}</p>
      )}
      <AdvancedSection title={tc("advancedOptions")}>
        <PositionField
          value={form.position}
          onChange={(v) => setForm({ ...form, position: v })}
          label={tc("positionLabel")}
          hint={tc("positionHint")}
        />
      </AdvancedSection>
    </FormModal>
  );
}
