"use client";

import { useEffect, useState } from "react";

interface AdminImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
}

/** Image element with a consistent fallback for unavailable admin media. */
export function AdminImage({ src, alt, className = "", loading }: AdminImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => setHasError(false), [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt ? `${alt}: image unavailable` : "Image unavailable"}
        className={`flex items-center justify-center bg-background-tertiary text-foreground-tertiary ${className}`}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-1/2 w-1/2 min-h-4 min-w-4">
          <path
            d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13ZM6 17h12l-3.8-5-2.7 3.2-1.8-2.1L6 17Zm3-7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
            fill="currentColor"
          />
          <path d="m3 3 18 18" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={className}
      onError={() => setHasError(true)}
    />
  );
}
