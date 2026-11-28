import { AdminImage } from "@/shared/components/admin-image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { BannerFormModal } from "./BannerFormModal";
import { SortableList, OrderBadge } from "@/shared/components/sortable-list";
import { api } from "@/lib/api-client";
import { showApiErrorToast, showSuccessToast, toastMessages } from "@/lib/toast";
import { ConfirmModal } from "@/shared/components/confirm-modal";

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  archiveDescription: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
}

interface BannerTabProps {
  archived: boolean;
  banners: Banner[];
  onDelete: (id: string) => void;
  onRefresh: () => void;
  onReorder: (orderedIds: string[]) => void;
  onCreated: (id: string) => void;
  getHighlightProps: (id: string) => { "data-highlight-id": string; className: string };
  isModalOpen: boolean;
  onModalOpenChange: (open: boolean) => void;
}

export function BannerTab({
  archived,
  banners,
  onDelete,
  onRefresh,
  onReorder,
  onCreated,
  getHighlightProps,
  isModalOpen,
  onModalOpenChange,
}: BannerTabProps) {
  const t = useTranslations("homeManagement");
  const tCommon = useTranslations("common");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<Banner | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Banner | null>(null);
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function changeArchiveStatus() {
    if (!archiveTarget) return;
    setSaving(true);
    try {
      await api.patch(`/api/banners/${archiveTarget.id}`, { archived: !archived, description });
      onRefresh();
      setArchiveTarget(null);
      showSuccessToast(tCommon("saved"));
    } catch (error) {
      showApiErrorToast(error, toastMessages.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  const handleEdit = (banner: Banner) => {
    setEditingId(banner.id);
    setEditingData(banner);
    onModalOpenChange(true);
  };

  return (
    <div className="space-y-0 md:space-y-4">
      {banners.length === 0 ? (
        <div className="bg-background-secondary border border-border rounded-xl p-12 text-center">
          <p className="text-foreground-secondary">
            {t(archived ? "noArchivedBanners" : "noBanners")}
          </p>
        </div>
      ) : (
        (() => {
          const renderItem = (b: Banner, index: number, handle: React.ReactNode) => {
            const hp = getHighlightProps(b.id);
            return (
              <div
                {...hp}
                className={`group overflow-hidden rounded-xl border border-border bg-background-secondary p-3 transition-colors hover:border-border-light sm:p-4 ${hp.className}`}
              >
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <div className="shrink-0">{handle}</div>
                  <div className="shrink-0">
                    <OrderBadge order={index + 1} />
                  </div>
                  <div className="h-[72px] w-[92px] shrink-0 overflow-hidden rounded-lg bg-background-tertiary ring-1 ring-white/5 sm:h-20 sm:w-32">
                    {b.imageUrl && (
                      <AdminImage
                        src={b.imageUrl}
                        alt={b.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 py-0.5">
                    <p className="line-clamp-2 text-sm font-semibold leading-5 text-foreground sm:text-base">
                      {b.title || (
                        <span className="text-foreground-secondary">{t("bannerNoTitle")}</span>
                      )}
                    </p>
                    {(archived ? (b.archiveDescription ?? b.subtitle) : b.subtitle) ? (
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-foreground-secondary sm:text-sm">
                        {archived ? (b.archiveDescription ?? b.subtitle) : b.subtitle}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 sm:mt-4 sm:justify-end sm:gap-4 sm:pt-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      b.isActive ? "bg-green-500/15 text-green-400" : "bg-gray-500/15 text-gray-400"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${b.isActive ? "bg-green-400" : "bg-gray-400"}`}
                    />
                    {archived
                      ? t("archived")
                      : b.isActive
                        ? tCommon("active")
                        : tCommon("inactive")}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="min-h-10 rounded-lg border border-gold-500/40 px-3 text-sm text-gold-300"
                      onClick={() => {
                        setDescription(b.archiveDescription ?? b.subtitle ?? "");
                        setArchiveTarget(b);
                      }}
                    >
                      {t(archived ? "restoreBanner" : "archiveBanner")}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(b)}
                      className="inline-flex min-h-10 min-w-[76px] items-center justify-center rounded-lg border border-gold-500/30 bg-gold-500/10 px-3 text-sm font-semibold text-gold-300 transition-colors hover:border-gold-500/50 hover:bg-gold-500/20 active:scale-[0.98]"
                    >
                      {tCommon("edit")}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(b.id)}
                      className="inline-flex min-h-10 min-w-[76px] items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 px-3 text-sm font-semibold text-red-300 transition-colors hover:border-red-500/50 hover:bg-red-500/20 active:scale-[0.98]"
                    >
                      {tCommon("delete")}
                    </button>
                  </div>
                </div>
              </div>
            );
          };
          return archived ? (
            <div className="space-y-3">
              {banners.map((banner, index) => (
                <div key={banner.id}>{renderItem(banner, index, null)}</div>
              ))}
            </div>
          ) : (
            <SortableList
              items={banners}
              onReorder={onReorder}
              className="space-y-3 md:space-y-4"
              renderItem={renderItem}
            />
          );
        })()
      )}

      <ConfirmModal
        isOpen={archiveTarget !== null}
        title={t(archived ? "restoreBanner" : "archiveBanner")}
        confirmLabel={t(archived ? "restoreBanner" : "archiveBanner")}
        message={t(archived ? "restoreBannerHint" : "archiveBannerHint")}
        isLoading={saving}
        onConfirm={changeArchiveStatus}
        onCancel={() => setArchiveTarget(null)}
      >
        {!archived && (
          <label className="block text-sm">
            {t("archiveDescription")}
            <textarea
              maxLength={3000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-2 w-full rounded-lg border border-border bg-background p-2"
              rows={4}
            />
          </label>
        )}
      </ConfirmModal>

      <BannerFormModal
        isOpen={isModalOpen}
        editingId={editingId}
        initialData={editingData}
        onClose={() => {
          setEditingId(null);
          setEditingData(null);
          onModalOpenChange(false);
        }}
        onDataChange={(createdId) => {
          onRefresh();
          if (createdId) onCreated(createdId);
        }}
      />
    </div>
  );
}
