import { useTranslations } from "next-intl";
import { ImageUpload } from "@/shared/components/image-upload";
import { FormModal } from "@/shared/components/form-modal";
import { WinnerForm } from "./types";
import { DatePicker } from "@resto-hub/ui";

interface WinnerFormModalProps {
  isOpen: boolean;
  editingId: string | null;
  form: WinnerForm;
  setForm: (form: WinnerForm) => void;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
  error?: string;
}

export function WinnerFormModal({
  isOpen,
  editingId,
  form,
  setForm,
  isSaving,
  onClose,
  onSubmit,
  imageFile,
  setImageFile,
  error,
}: WinnerFormModalProps) {
  const t = useTranslations("challenge");
  const tc = useTranslations("common");

  return (
    <FormModal
      isOpen={isOpen}
      title={editingId ? t("editWinner") : t("addWinner")}
      onClose={onClose}
      onSubmit={onSubmit}
      error={error}
      isSaving={isSaving}
      submitLabel={editingId ? tc("save") : tc("add")}
      closeDisabled={isSaving}
      overlayClassName="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-2 sm:items-center sm:p-4"
      contentClassName="my-auto w-full max-w-lg rounded-lg border border-border bg-background-secondary p-4 sm:p-6"
    >
      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("winnerNameLabel")} <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={form.participantName}
          onChange={(e) => setForm({ ...form, participantName: e.target.value })}
          required
          className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-gold-500"
        />
      </div>
      <ImageUpload
        value={form.imageUrl}
        onChange={(url, file) => {
          setForm({ ...form, imageUrl: url });
          setImageFile(file || null);
        }}
        label={t("imageLabel")}
        folder="challenge"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm text-foreground-secondary mb-1">
            {t("winnerChallengeLabel")}
          </label>
          <input
            type="text"
            value={form.challengeName}
            onChange={(e) => setForm({ ...form, challengeName: e.target.value })}
            className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-gold-500"
          />
        </div>
        <div>
          <label className="block text-sm text-foreground-secondary mb-1">
            {t("winnerAwardLabel")}
          </label>
          <input
            type="text"
            value={form.discountAwarded}
            onChange={(e) => setForm({ ...form, discountAwarded: e.target.value })}
            className="w-full bg-background border border-border rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-gold-500"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm text-foreground-secondary mb-1">
          {t("completedAtLabel")}
        </label>
        <DatePicker
          value={form.completedAt}
          onChange={(completedAt) => setForm({ ...form, completedAt })}
        />
      </div>
    </FormModal>
  );
}
