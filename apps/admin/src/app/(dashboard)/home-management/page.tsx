"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { showSuccessToast, showApiErrorToast, toastMessages } from "@/lib/toast";
import { useTranslations } from "next-intl";
import { ConfirmModal } from "@/shared/components/confirm-modal";
import { BannerTab } from "./_components/BannerTab";
import { useReorder } from "@/shared/hooks/use-reorder";
import { useHighlightNew } from "@/shared/hooks/use-highlight-new";

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  archivedAt: string | null;
  archiveDescription: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
}

export default function HomeManagementPage() {
  const t = useTranslations("homeManagement");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const [showArchive, setShowArchive] = useState(false);
  const [bannerModalOpen, setBannerModalOpen] = useState(false);

  const bannersQuery = useQuery({
    queryKey: ["banners"],
    queryFn: () => api.get<{ data: Banner[] }>("/api/banners"),
  });

  const banners = bannersQuery.data?.data ?? [];
  const loading = bannersQuery.isPending;
  const activeBanners = banners.filter((banner) => !banner.archivedAt);
  const archivedBanners = banners.filter((banner) => banner.archivedAt);

  const bannerHighlight = useHighlightNew();
  const { reorder: reorderBanners } = useReorder<Banner>({
    module: "banner",
    queryKey: ["banners"],
    selectItems: (data) => (data as { data: Banner[] }).data,
    applyItems: (data, next) => ({ ...(data as object), data: next }),
    getId: (item) => item.id,
  });

  const refreshData = () => queryClient.invalidateQueries({ queryKey: ["banners"] });

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const deleteBanner = (id: string) => {
    setDeleteConfirmId(id);
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;
    setDeleteError("");
    setIsDeleting(true);
    try {
      await api.delete(`/api/banners/${deleteConfirmId}`);
      await refreshData();
      setDeleteConfirmId(null);
      showSuccessToast(toastMessages.deleted);
    } catch (error) {
      console.error(`Delete banner error:`, error);
      setDeleteError(error instanceof Error ? error.message : "Delete failed");
      showApiErrorToast(error, toastMessages.deleteFailed);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <header className="mb-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-foreground whitespace-nowrap">{t("title")}</h2>
          {!showArchive && (
            <button
              onClick={() => setBannerModalOpen(true)}
              className="inline-flex h-10 w-auto shrink-0 items-center justify-center rounded-lg bg-gold-500 px-4 py-2 font-semibold text-background transition-colors hover:bg-gold-600"
            >
              + {tCommon("add")}
            </button>
          )}
        </div>
        <p className="text-foreground-secondary mt-2 md:mt-1">{t("subtitle")}</p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2">
        {[false, true].map((archived) => (
          <button
            key={String(archived)}
            type="button"
            aria-pressed={archived === showArchive}
            className="rounded-lg border border-border px-4 py-2 aria-pressed:bg-gold-500 aria-pressed:text-background"
            onClick={() => {
              setShowArchive(archived);
              setBannerModalOpen(false);
            }}
          >
            {archived
              ? t("archiveTab", { count: archivedBanners.length })
              : t("bannersTab", { count: activeBanners.length })}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-background-secondary border border-border rounded-lg p-4 animate-pulse"
            >
              <div className="h-4 bg-background-tertiary rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <BannerTab
          key={String(showArchive)}
          archived={showArchive}
          banners={showArchive ? archivedBanners : activeBanners}
          onDelete={deleteBanner}
          onRefresh={refreshData}
          onReorder={(ids) =>
            reorderBanners([...ids, ...archivedBanners.map((banner) => banner.id)])
          }
          onCreated={bannerHighlight.flash}
          getHighlightProps={bannerHighlight.getHighlightProps}
          isModalOpen={bannerModalOpen}
          onModalOpenChange={setBannerModalOpen}
        />
      )}

      <ConfirmModal
        isOpen={deleteConfirmId !== null}
        title={t("delete")}
        message={t("deleteBannerConfirm")}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        error={deleteError}
        onCancel={() => {
          setDeleteConfirmId(null);
          setDeleteError("");
        }}
      />
    </>
  );
}
