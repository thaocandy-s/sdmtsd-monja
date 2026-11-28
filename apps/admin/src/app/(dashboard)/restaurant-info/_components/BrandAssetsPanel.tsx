import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { api } from "@/lib/api-client";
import { showSuccessToast, showApiErrorToast } from "@/lib/toast";
import { uploadImage } from "@/shared/components/image-upload";
import { BrandAssetsTab } from "./BrandAssetsTab";

export function BrandAssetsPanel({
  restaurantInfo,
}: {
  restaurantInfo: {
    name: string;
    logoUrl?: string | null;
    faviconUrl?: string | null;
    logoSubtitle?: string | null;
  } | null;
}) {
  const t = useTranslations("homeManagement");
  const queryClient = useQueryClient();
  const [logoUrl, setLogoUrl] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [logoSubtitle, setLogoSubtitle] = useState("");
  const [restaurantName, setRestaurantName] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  // Seed the brand asset form whenever fresh info arrives
  useEffect(() => {
    if (!restaurantInfo) return;
    setLogoUrl(restaurantInfo.logoUrl || "");
    setFaviconUrl(restaurantInfo.faviconUrl || "");
    setLogoSubtitle(restaurantInfo.logoSubtitle || "鉄板・もんじゃ・居酒屋");
    setRestaurantName(restaurantInfo.name || "三代目土信田商店");
  }, [restaurantInfo]);

  const handleSaveAssets = async () => {
    setSaving(true);
    try {
      let finalLogoUrl = logoUrl;
      let finalFaviconUrl = faviconUrl;

      if (logoFile) {
        finalLogoUrl = await uploadImage(logoFile, "brand");
      }
      if (faviconFile) {
        finalFaviconUrl = await uploadImage(faviconFile, "brand");
      }

      await api.patch("/api/info", {
        logoUrl: finalLogoUrl,
        faviconUrl: finalFaviconUrl,
        logoSubtitle: logoSubtitle,
        name: restaurantName,
      });

      showSuccessToast(t("saveSuccess"));

      setLogoFile(null);
      setFaviconFile(null);
      queryClient.invalidateQueries({ queryKey: ["restaurant-info"] });
    } catch (err: any) {
      console.error(err);
      showApiErrorToast(err, t("saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <BrandAssetsTab
      logoUrl={logoUrl}
      setLogoUrl={setLogoUrl}
      setLogoFile={setLogoFile}
      faviconUrl={faviconUrl}
      setFaviconUrl={setFaviconUrl}
      setFaviconFile={setFaviconFile}
      logoSubtitle={logoSubtitle}
      setLogoSubtitle={setLogoSubtitle}
      restaurantName={restaurantName}
      setRestaurantName={setRestaurantName}
      handleSaveAssets={handleSaveAssets}
      saving={saving}
    />
  );
}
