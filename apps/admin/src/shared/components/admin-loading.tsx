import { AdminImage } from "@/shared/components/admin-image";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api-client";

interface AdminLoadingProps {
  message?: string;
  variant?: "screen" | "content";
}

function Shimmer({ className }: { className: string }) {
  return <div aria-hidden="true" className={`admin-loading-shimmer ${className}`} />;
}

export function AdminLoading({
  message = "Loading your workspace…",
  variant = "screen",
}: AdminLoadingProps) {
  const [logoUrl, setLogoUrl] = useState(getApiUrl("/images/logo.png"));

  useEffect(() => {
    fetch(getApiUrl("/api/info"))
      .then((res) =>
        res.ok && res.headers.get("content-type")?.includes("application/json") ? res.json() : null
      )
      .then((data) => {
        if (data?.data?.logoUrl) {
          setLogoUrl(getApiUrl(data.data.logoUrl));
        }
      })
      .catch(() => {
        // Keep the default logo when restaurant info is unavailable.
      });
  }, []);

  if (variant === "content") {
    return (
      <div className="space-y-6" role="status" aria-label={message}>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-500/20 bg-gold-500/10">
            <LoaderCircle className="h-5 w-5 animate-spin text-gold-400" />
          </div>
          <div className="space-y-2">
            <Shimmer className="h-4 w-32 rounded-md" />
            <Shimmer className="h-3 w-52 rounded-md" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {["w-2/5", "w-1/2", "w-1/3"].map((width) => (
            <div
              key={width}
              className="rounded-xl border border-border bg-background-secondary p-5"
            >
              <Shimmer className={`mb-4 h-3 ${width} rounded-md`} />
              <Shimmer className="h-8 w-1/3 rounded-md" />
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-border bg-background-secondary p-5">
          <Shimmer className="mb-5 h-4 w-40 rounded-md" />
          <div className="space-y-4">
            {["w-full", "w-11/12", "w-4/5", "w-10/12"].map((width) => (
              <Shimmer key={width} className={`h-10 ${width} rounded-lg`} />
            ))}
          </div>
        </div>
        <span className="sr-only">{message}</span>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-[calc(100vh-7rem)] items-center justify-center px-4 py-10"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-lg rounded-3xl border border-border bg-background-secondary/80 p-8 text-center shadow-2xl shadow-black/20 backdrop-blur sm:p-10">
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-gold-500/30 bg-gold-500/10 p-3 shadow-[0_0_45px_rgba(201,169,110,0.12)]">
          <div className="absolute inset-0 animate-ping rounded-3xl border border-gold-500/20" />
          <AdminImage
            src={logoUrl}
            alt="Restaurant logo"
            className="relative max-h-full max-w-full object-contain"
          />
        </div>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-foreground-secondary">
          {message}
        </p>
        <div className="mx-auto mt-6 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-background-tertiary">
          <div className="admin-loading-progress h-full w-1/2 rounded-full bg-gold-500" />
        </div>
        <span className="sr-only">{message}</span>
      </div>
    </div>
  );
}
