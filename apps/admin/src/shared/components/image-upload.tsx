"use client";

import { AdminImage } from "@/shared/components/admin-image";

import { useEffect, useState, useRef } from "react";
import { useAuthStore } from "@/shared/hooks/use-auth-store";
import { useTranslations } from "next-intl";
import { getApiUrl } from "@/lib/api-client";
import { showWarningToast } from "@/lib/toast";

/* ------------------------------------------------------------------ */
/*  Shared upload helper                                               */
/* ------------------------------------------------------------------ */

/** Upload a single image file to /api/media/upload and return its public URL. */
export function uploadImage(
  file: File,
  folder: string | undefined,
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("files", file);
    if (folder) formData.append("folder", folder);

    const xhr = new XMLHttpRequest();
    const basePath =
      typeof window !== "undefined" && window.location.pathname.startsWith("/admin")
        ? "/admin"
        : "";
    xhr.open("POST", `${basePath}/api/media/upload`);
    const token = useAuthStore.getState().accessToken;
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };

    xhr.onload = () => {
      let body: { message?: string; data?: Array<{ url: string }> } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300 && body.data?.[0]?.url) {
        resolve(body.data[0].url);
      } else {
        reject(new Error(body.message || `HTTP ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(formData);
  });
}

/** Import a remote image into managed storage and return its public URL. */
async function importImageUrl(url: string, folder?: string): Promise<string> {
  const token = useAuthStore.getState().accessToken;
  const response = await fetch(getApiUrl("/api/media/import"), {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ url, folder }),
  });
  const body = (await response.json().catch(() => ({}))) as {
    message?: string;
    data?: { url?: string };
  };
  if (!response.ok || !body.data?.url) throw new Error(body.message || `HTTP ${response.status}`);
  return body.data.url;
}

/* ------------------------------------------------------------------ */
/*  Single image upload                                                */
/* ------------------------------------------------------------------ */

interface ImageUploadProps {
  value: string;
  onChange: (url: string, file?: File | null) => void;
  label?: string;
  required?: boolean;
  folder?: string;
}

export function ImageUpload({
  value,
  onChange,
  label,
  required = false,
  folder,
}: ImageUploadProps) {
  const t = useTranslations("imageUpload");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [urlInput, setUrlInput] = useState(value);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setUrlInput(value), [value]);

  const displayLabel = label || t("defaultLabel");

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError(t("pleaseSelectImage"));
      showWarningToast(t("pleaseSelectImage"));
      return;
    }
    setError("");
    const localUrl = URL.createObjectURL(file);
    onChange(localUrl, file);
  };

  const handleImportUrl = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setUploading(true);
    setError("");
    try {
      const managedUrl = await importImageUrl(trimmed, folder);
      onChange(managedUrl, null);
    } catch (importError) {
      const message = importError instanceof Error ? importError.message : t("importFailed");
      setError(message);
      showWarningToast(message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="block text-sm text-foreground-secondary">
          {displayLabel}
          {required && <span className="text-red-400"> *</span>}
        </label>
        {value && !uploading && (
          <button
            type="button"
            onClick={() => {
              setUrlInput("");
              onChange("", null);
            }}
            className="text-xs text-red-400 hover:text-red-300"
          >
            {t("remove")}
          </button>
        )}
      </div>

      {value && (
        <div className="mb-2 w-full h-32 bg-background-tertiary rounded-lg overflow-hidden">
          <AdminImage src={getApiUrl(value)} alt="Preview" className="w-full h-full object-cover" />
        </div>
      )}

      {uploading && (
        <div className="mb-2">
          <div className="h-2 bg-background rounded-full overflow-hidden">
            <div className="h-full bg-gold-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-foreground-secondary mt-1 text-center">
            {t("uploading")} {progress}%
          </p>
        </div>
      )}

      {error && <p className="mb-2 text-xs text-red-400">{error}</p>}

      {!uploading && (
        <>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
              dragActive
                ? "border-gold-500 bg-gold-500/10"
                : "border-border hover:border-gold-500/60"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = "";
              }}
            />
            <p className="text-sm text-foreground-secondary">{t("dragDropSingle")}</p>
          </div>

          <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
            <span className="whitespace-nowrap text-xs text-foreground-tertiary">
              {t("orPasteUrl")}
            </span>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleImportUrl();
                }
              }}
              placeholder="https://..."
              className="min-w-0 w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-gold-500"
            />
            <button
              type="button"
              onClick={() => void handleImportUrl()}
              disabled={!urlInput.trim()}
              className="min-h-10 whitespace-nowrap bg-background-tertiary hover:bg-background disabled:opacity-50 border border-border px-3 rounded-lg text-sm text-foreground"
            >
              {t("importUrl")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Multi-image upload (for arrays of URLs)                           */
/* ------------------------------------------------------------------ */

interface MultiImageUploadProps {
  value: string[];
  onChange: (urls: string[], files: File[]) => void;
  files?: File[];
  label?: string;
  folder?: string;
}

export function MultiImageUpload({
  value,
  onChange,
  files = [],
  label,
  folder,
}: MultiImageUploadProps) {
  const t = useTranslations("imageUpload");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayLabel = label || t("defaultMultiLabel");

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError(t("pleaseSelectImage"));
      showWarningToast(t("pleaseSelectImage"));
      return;
    }
    setError("");
    const localUrl = URL.createObjectURL(file);
    onChange([...value, localUrl], [...files, file]);
  };

  const addUrl = async () => {
    const trimmed = urlInput.trim();
    if (trimmed) {
      setUploading(true);
      setError("");
      try {
        const managedUrl = await importImageUrl(trimmed, folder);
        onChange([...value, managedUrl], files);
        setUrlInput("");
      } catch (importError) {
        const message = importError instanceof Error ? importError.message : t("importFailed");
        setError(message);
        showWarningToast(message);
      } finally {
        setUploading(false);
      }
    }
  };

  const removeAt = (index: number) => {
    const urlToRemove = value[index];
    const newUrls = value.filter((_, i) => i !== index);

    let newFiles = [...files];
    if (urlToRemove.startsWith("blob:")) {
      const blobUrls = value.filter((url) => url.startsWith("blob:"));
      const blobIndex = blobUrls.indexOf(urlToRemove);
      if (blobIndex !== -1) {
        newFiles = files.filter((_, i) => i !== blobIndex);
      }
    }
    onChange(newUrls, newFiles);
  };

  return (
    <div>
      <label className="block text-sm text-foreground-secondary mb-1">{displayLabel}</label>

      {value.length > 0 && (
        <div className="grid grid-cols-4 gap-2 mb-2">
          {value.map((url, i) => (
            <div
              key={i}
              className="relative aspect-square bg-background-tertiary rounded-lg overflow-hidden"
            >
              <AdminImage
                src={getApiUrl(url)}
                alt={`Image ${i + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute top-1 right-1 bg-black/70 hover:bg-red-500 text-white w-5 h-5 rounded-full text-xs leading-none"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}

      {uploading && (
        <div className="mb-2">
          <div className="h-2 bg-background rounded-full overflow-hidden">
            <div className="h-full bg-gold-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-foreground-secondary mt-1 text-center">
            {t("uploading")} {progress}%
          </p>
        </div>
      )}

      {error && <p className="mb-2 text-xs text-red-400">{error}</p>}

      {!uploading && (
        <>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-3 text-center cursor-pointer transition-colors ${
              dragActive
                ? "border-gold-500 bg-gold-500/10"
                : "border-border hover:border-gold-500/60"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = "";
              }}
            />
            <p className="text-sm text-foreground-secondary">{t("dragDropMulti")}</p>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void addUrl();
                }
              }}
              placeholder={t("pastePlaceholder")}
              className="flex-1 bg-background border border-border rounded-lg px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-gold-500"
            />
            <button
              type="button"
              onClick={() => void addUrl()}
              className="bg-background-tertiary hover:bg-background border border-border px-3 py-1.5 rounded-lg text-sm text-foreground"
            >
              {t("add")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
