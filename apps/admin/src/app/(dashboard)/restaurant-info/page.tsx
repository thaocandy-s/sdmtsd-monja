"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toSlug } from "@resto-hub/utils";
import { api } from "@/lib/api-client";
import { showSuccessToast, showApiErrorToast } from "@/lib/toast";
import { useAuthStore } from "@/shared/hooks/use-auth-store";
import { Restaurant, RestaurantFormData } from "./_components/types";
import { BasicInfoSection } from "./_components/BasicInfoSection";
import { MapLocationSection } from "./_components/MapLocationSection";
import { OpeningHoursSection } from "./_components/OpeningHoursSection";
import { SocialLinksSection } from "./_components/SocialLinksSection";
import { BrandAssetsPanel } from "./_components/BrandAssetsPanel";
import { TaxRateSection } from "./_components/TaxRateSection";
import { HomeIntroSection } from "./_components/HomeIntroSection";
import { MonjaSection } from "./_components/MonjaSection";
import { BeerArtIntroSection } from "./_components/BeerArtIntroSection";
import { ChallengeIntroSection } from "./_components/ChallengeIntroSection";
import { OtherIntroSection } from "./_components/OtherIntroSection";
import { ForeignMenuSection } from "./_components/ForeignMenuSection";
import { uploadImage } from "@/shared/components/image-upload";

async function uploadPendingImages(urls: string[], files: File[], folder: string) {
  let pendingFileIndex = 0;
  return Promise.all(
    urls.map((url) => {
      if (!url.startsWith("blob:")) return Promise.resolve(url);
      const file = files[pendingFileIndex++];
      if (!file) throw new Error(`Missing image file for ${folder}`);
      return uploadImage(file, folder);
    })
  );
}

export default function RestaurantInfoPage() {
  const [showBrandAssets, setShowBrandAssets] = useState(false);
  const tBrand = useTranslations("homeManagement");
  const t = useTranslations("restaurantInfo");
  const tCommon = useTranslations("common");
  const queryClient = useQueryClient();
  const { hasPermission } = useAuthStore();
  const canEditTax = hasPermission("settings", "update");

  const [saving, setSaving] = useState(false);
  const [taxRate, setTaxRate] = useState("");
  const [homeIntroImageFile, setHomeIntroImageFile] = useState<File | null>(null);
  const [monjaImageFile, setMonjaImageFile] = useState<File | null>(null);
  const [monjaVideoFile, setMonjaVideoFile] = useState<File | null>(null);
  const [challengeImageFile, setChallengeImageFile] = useState<File | null>(null);
  const [otherImageFile, setOtherImageFile] = useState<File | null>(null);
  const [foreignMenuFiles, setForeignMenuFiles] = useState<File[]>([]);
  const [foodMenuFiles, setFoodMenuFiles] = useState<File[]>([]);
  const [drinkMenuFiles, setDrinkMenuFiles] = useState<File[]>([]);

  const [form, setForm] = useState<RestaurantFormData>({
    name: "",
    slug: "",
    description: "",
    address: "",
    phone: "",
    email: "",
    latitude: "",
    longitude: "",
    googlePlaceId: "",
    googleMapQuery: "",
    openingHours: {
      monday: "11:00 - 22:00",
      tuesday: "11:00 - 22:00",
      wednesday: "11:00 - 22:00",
      thursday: "11:00 - 22:00",
      friday: "11:00 - 23:00",
      saturday: "11:00 - 23:00",
      sunday: "11:00 - 22:00",
    },
    holidays: "",
    socialLinks: [],
    homeIntroTitle: "",
    homeIntroDescription: "",
    homeIntroImageUrl: "",
    showHomeIntro: true,
    monjaImageUrl: "",
    monjaVideoUrl: "",
    showMonjaSection: true,
    beerArtEyebrowEn: "",
    beerArtEyebrowJa: "",
    beerArtTitleEn: "",
    beerArtTitleJa: "",
    beerArtDescriptionEn: "",
    beerArtDescriptionJa: "",
    challengeImageUrl: "",
    challengeEyebrowEn: "",
    challengeEyebrowJa: "",
    challengeTitleEn: "",
    challengeTitleJa: "",
    challengeDescriptionEn: "",
    challengeDescriptionJa: "",
    otherImageUrl: "",
    otherTitleEn: "",
    otherTitleJa: "",
    otherDescriptionEn: "",
    otherDescriptionJa: "",
    foreignMenuImages: [],
    foodMenuImages: [],
    drinkMenuImages: [],
    isActive: true,
  });

  const infoQuery = useQuery({
    queryKey: ["restaurant-info"],
    queryFn: () => api.get<{ data: Restaurant | null }>("/api/info"),
  });

  const taxQuery = useQuery({
    queryKey: ["settings", "tax-rate"],
    queryFn: () => api.get<{ data: { taxRate: number } }>("/api/settings/tax-rate"),
  });

  const restaurant = infoQuery.data?.data ?? null;
  const loading = infoQuery.isPending;

  // Seed the form whenever fresh info arrives
  useEffect(() => {
    if (!restaurant) return;
    setForm({
      name: restaurant.name,
      slug: restaurant.slug,
      description: restaurant.description || "",
      address: restaurant.address || "",
      phone: restaurant.phone || "",
      email: restaurant.email || "",
      latitude: restaurant.latitude?.toString() || "",
      longitude: restaurant.longitude?.toString() || "",
      googlePlaceId: restaurant.googlePlaceId || "",
      googleMapQuery: restaurant.googleMapQuery || "",
      openingHours: {
        monday: restaurant.openingHours?.monday || "11:00 - 22:00",
        tuesday: restaurant.openingHours?.tuesday || "11:00 - 22:00",
        wednesday: restaurant.openingHours?.wednesday || "11:00 - 22:00",
        thursday: restaurant.openingHours?.thursday || "11:00 - 22:00",
        friday: restaurant.openingHours?.friday || "11:00 - 23:00",
        saturday: restaurant.openingHours?.saturday || "11:00 - 23:00",
        sunday: restaurant.openingHours?.sunday || "11:00 - 22:00",
        ...restaurant.openingHours,
      },
      holidays: restaurant.holidays ? JSON.stringify(restaurant.holidays) : "",
      socialLinks: Array.isArray(restaurant.socialLinks)
        ? restaurant.socialLinks
        : Object.entries(restaurant.socialLinks || {}).map(([icon, url], index) => ({
            id: icon,
            label: icon === "twitter" ? "X" : icon.charAt(0).toUpperCase() + icon.slice(1),
            url,
            icon,
            sortOrder: index,
          })),
      homeIntroTitle: restaurant.homeIntroTitle || "",
      homeIntroDescription: restaurant.homeIntroDescription || "",
      homeIntroImageUrl: restaurant.homeIntroImageUrl || "",
      showHomeIntro: restaurant.showHomeIntro !== false,
      monjaImageUrl: restaurant.monjaImageUrl || "",
      monjaVideoUrl: restaurant.monjaVideoUrl || "",
      showMonjaSection: restaurant.showMonjaSection !== false,
      beerArtEyebrowEn: restaurant.beerArtEyebrowEn || "",
      beerArtEyebrowJa: restaurant.beerArtEyebrowJa || "",
      beerArtTitleEn: restaurant.beerArtTitleEn || "",
      beerArtTitleJa: restaurant.beerArtTitleJa || "",
      beerArtDescriptionEn: restaurant.beerArtDescriptionEn || "",
      beerArtDescriptionJa: restaurant.beerArtDescriptionJa || "",
      challengeImageUrl: restaurant.challengeImageUrl || "",
      challengeEyebrowEn: restaurant.challengeEyebrowEn || "",
      challengeEyebrowJa: restaurant.challengeEyebrowJa || "",
      challengeTitleEn: restaurant.challengeTitleEn || "",
      challengeTitleJa: restaurant.challengeTitleJa || "",
      challengeDescriptionEn: restaurant.challengeDescriptionEn || "",
      challengeDescriptionJa: restaurant.challengeDescriptionJa || "",
      otherImageUrl: restaurant.otherImageUrl || "",
      otherTitleEn: restaurant.otherTitleEn || "",
      otherTitleJa: restaurant.otherTitleJa || "",
      otherDescriptionEn: restaurant.otherDescriptionEn || "",
      otherDescriptionJa: restaurant.otherDescriptionJa || "",
      foreignMenuImages: restaurant.foreignMenuImages || [],
      foodMenuImages: restaurant.foodMenuImages || [],
      drinkMenuImages: restaurant.drinkMenuImages || [],
      isActive: restaurant.isActive,
    });
  }, [restaurant]);

  // Seed the tax rate field from the settings API
  useEffect(() => {
    const value = taxQuery.data?.data?.taxRate;
    if (typeof value === "number") setTaxRate(String(value));
  }, [taxQuery.data]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const homeIntroImageUrl = homeIntroImageFile
        ? await uploadImage(homeIntroImageFile, "restaurant")
        : form.homeIntroImageUrl;
      const monjaImageUrl = monjaImageFile
        ? await uploadImage(monjaImageFile, "restaurant/monja")
        : form.monjaImageUrl;
      const monjaVideoUrl = monjaVideoFile
        ? await uploadImage(monjaVideoFile, "restaurant/monja")
        : form.monjaVideoUrl;
      const challengeImageUrl = challengeImageFile
        ? await uploadImage(challengeImageFile, "restaurant/challenge")
        : form.challengeImageUrl;
      const otherImageUrl = otherImageFile
        ? await uploadImage(otherImageFile, "restaurant/other")
        : form.otherImageUrl;
      const [foreignMenuImages, foodMenuImages, drinkMenuImages] = await Promise.all([
        uploadPendingImages(form.foreignMenuImages, foreignMenuFiles, "restaurant/foreign-menu"),
        uploadPendingImages(form.foodMenuImages, foodMenuFiles, "restaurant/food-menu"),
        uploadPendingImages(form.drinkMenuImages, drinkMenuFiles, "restaurant/drink-menu"),
      ]);
      const payload = {
        ...form,
        openingHours: Object.fromEntries(
          Object.entries(form.openingHours).map(([day, value]) => {
            if (!value || value.toLowerCase() === "closed") return [day, value || "Closed"];
            const [open = "", close = ""] = value.split("-").map((part) => part.trim());
            // Repair legacy/incomplete values such as "16:00 - " before saving.
            return [
              day,
              `${/^\d{2}:\d{2}$/.test(open) ? open : "11:00"} - ${/^\d{2}:\d{2}$/.test(close) ? close : "22:00"}`,
            ];
          })
        ),
        homeIntroImageUrl,
        monjaImageUrl,
        monjaVideoUrl,
        challengeImageUrl,
        otherImageUrl,
        foreignMenuImages,
        foodMenuImages,
        drinkMenuImages,
        slug: form.slug || toSlug(form.name) || "restaurant",
        holidays: form.holidays ? JSON.parse(form.holidays) : {},
      };
      await api.put("/api/info", payload);
      setHomeIntroImageFile(null);
      setMonjaImageFile(null);
      setMonjaVideoFile(null);
      setChallengeImageFile(null);
      setOtherImageFile(null);
      setForeignMenuFiles([]);
      setFoodMenuFiles([]);
      setDrinkMenuFiles([]);
      if (canEditTax && taxRate !== "") {
        await api.put("/api/settings/tax-rate", { taxRate: Number(taxRate) });
        queryClient.invalidateQueries({ queryKey: ["settings", "tax-rate"] });
      }
      showSuccessToast(t("successMessage"));
      queryClient.invalidateQueries({ queryKey: ["restaurant-info"] });
    } catch (error) {
      console.error("Save info error:", error);
      showApiErrorToast(error, t("errorMessage"));
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="animate-pulse">
        <div className="h-40 bg-background-secondary rounded-lg" />
      </div>
    );

  return (
    <>
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-foreground">{t("title")}</h2>
        <p className="text-foreground-secondary mt-1">{t("subtitle")}</p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2">
        {[false, true].map((brand) => (
          <button
            key={String(brand)}
            type="button"
            aria-pressed={showBrandAssets === brand}
            className="rounded-lg border border-border px-4 py-2 aria-pressed:bg-gold-500 aria-pressed:text-background"
            onClick={() => setShowBrandAssets(brand)}
          >
            {brand ? tBrand("brandAssetsTab") : t("title")}
          </button>
        ))}
      </div>
      {showBrandAssets ? (
        <BrandAssetsPanel restaurantInfo={restaurant} />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-background-secondary border border-border rounded-lg p-4 sm:p-6 space-y-6 max-w-4xl"
        >
          {/* Basic Info Section */}
          <BasicInfoSection form={form} setForm={setForm} />

          <HomeIntroSection
            form={form}
            setForm={setForm}
            onImageFileChange={setHomeIntroImageFile}
          />

          <MonjaSection
            form={form}
            setForm={setForm}
            onImageFileChange={setMonjaImageFile}
            onVideoFileChange={setMonjaVideoFile}
          />

          <BeerArtIntroSection form={form} setForm={setForm} />

          <ChallengeIntroSection
            form={form}
            setForm={setForm}
            onImageFileChange={setChallengeImageFile}
          />

          <OtherIntroSection form={form} setForm={setForm} onImageFileChange={setOtherImageFile} />

          <ForeignMenuSection
            form={form}
            setForm={setForm}
            foreignFiles={foreignMenuFiles}
            foodFiles={foodMenuFiles}
            drinkFiles={drinkMenuFiles}
            onForeignFilesChange={setForeignMenuFiles}
            onFoodFilesChange={setFoodMenuFiles}
            onDrinkFilesChange={setDrinkMenuFiles}
          />

          {/* Map Location Section */}
          <MapLocationSection form={form} setForm={setForm} />

          {/* Opening Hours Section */}
          <OpeningHoursSection form={form} setForm={setForm} />

          {/* Follow Us / Social Links Section */}
          <SocialLinksSection form={form} setForm={setForm} />

          {/* Pricing / Tax Rate Section */}
          <TaxRateSection taxRate={taxRate} onChangeTaxRate={setTaxRate} disabled={!canEditTax} />

          {/* Footer */}
          <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <label className="flex items-center gap-2 cursor-pointer py-1">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="rounded border-border"
              />
              <span className="text-sm text-foreground">{t("active")}</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="bg-gold-500 hover:bg-gold-600 disabled:opacity-50 text-background px-6 py-2.5 rounded-lg font-medium transition-colors w-full sm:w-auto text-center flex items-center justify-center h-[42px] sm:h-auto"
            >
              {saving ? t("saving") : t("saveChanges")}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
