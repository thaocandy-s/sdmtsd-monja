import { useState } from "react";
import { useTranslations } from "next-intl";
import { api } from "@/lib/api-client";
import { showApiErrorToast, showSuccessToast, toastMessages } from "@/lib/toast";
import { FormModal } from "@/shared/components/form-modal";
import { TextInput } from "@/shared/components/form-fields";
import { AdvancedSection, PositionField } from "@/shared/components/advanced-section";
import { CatForm, emptyCat } from "./types";

interface FaqCategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (id: string) => void;
}

export function FaqCategoryFormModal({ isOpen, onClose, onCreated }: FaqCategoryFormModalProps) {
  const t = useTranslations("faq");
  const tc = useTranslations("common");
  const [form, setForm] = useState<CatForm>(emptyCat);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      const created = await api.post<{ data: { id: string } }>("/api/faq/categories", form);
      onCreated(created.data.id);
      showSuccessToast(tc("created"));
      setForm(emptyCat);
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Save failed");
      showApiErrorToast(cause, toastMessages.saveFailed);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormModal
      isOpen={isOpen}
      title={t("addCategory")}
      onClose={onClose}
      onSubmit={handleSubmit}
      error={error}
      isSaving={isSaving}
      submitLabel={tc("add")}
      closeDisabled={isSaving}
    >
      <div className="grid grid-cols-2 gap-4">
        <TextInput
          label={t("nameLabel")}
          value={form.name}
          onChange={(name) => setForm({ ...form, name })}
          required
          disabled={isSaving}
        />
        <TextInput
          label={t("slugLabel")}
          value={form.slug}
          onChange={(slug) => setForm({ ...form, slug })}
          required
          disabled={isSaving}
        />
      </div>

      <AdvancedSection title={tc("advancedOptions")}>
        <PositionField
          value={form.position}
          onChange={(v) => setForm({ ...form, position: v })}
          label={tc("positionLabel")}
          hint={tc("positionHint")}
          disabled={isSaving}
        />
      </AdvancedSection>
    </FormModal>
  );
}
