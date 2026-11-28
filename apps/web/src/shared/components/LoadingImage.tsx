"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { cn, Skeleton } from "@resto-hub/ui";

type LoadingImageProps = ImageProps & {
  skeletonClassName?: string;
  backdrop?: boolean;
};

interface ImagePlaceholderProps {
  className?: string;
}

export function ImagePlaceholder({ className }: ImagePlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 flex items-center justify-center overflow-hidden bg-background-tertiary",
        className
      )}
    >
      <Skeleton className="absolute inset-0 animate-none rounded-none" />
      <Image
        src="/images/logo.png"
        alt=""
        width={180}
        height={96}
        className="relative z-10 h-auto w-2/5 max-w-36 object-contain opacity-35 grayscale"
      />
    </div>
  );
}

export function LoadingImage({
  className,
  skeletonClassName,
  backdrop = false,
  onError,
  onLoad,
  src,
  ...props
}: LoadingImageProps) {
  const sourceKey = typeof src === "string" ? src : "src" in src ? src.src : src.default.src;
  const [loadedSource, setLoadedSource] = useState<string | null>(null);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const isLoaded = loadedSource === sourceKey;
  const hasFailed = failedSource === sourceKey;

  return (
    <>
      {backdrop && (
        <Image
          src={src}
          alt=""
          aria-hidden="true"
          fill
          sizes="(min-width: 1024px) 15vw, 30vw"
          className="pointer-events-none scale-110 object-cover opacity-40 blur-xl"
        />
      )}
      {!isLoaded && (
        <Skeleton
          aria-hidden="true"
          className={cn(
            "absolute inset-0 z-10 rounded-none",
            hasFailed && "animate-none",
            skeletonClassName
          )}
        />
      )}
      <Image
        {...props}
        src={src}
        className={cn(
          "transition-opacity duration-300",
          isLoaded ? "opacity-100" : "opacity-0",
          className
        )}
        onLoad={(event) => {
          setLoadedSource(sourceKey);
          onLoad?.(event);
        }}
        onError={(event) => {
          setFailedSource(sourceKey);
          onError?.(event);
        }}
      />
    </>
  );
}
