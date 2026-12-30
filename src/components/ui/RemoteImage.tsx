"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { cx, resolveAssetUrl } from "@/lib/format";

interface RemoteImageProps {
  src: string | null;
  alt: string;
  /** Shown when there is no image or it fails to load. */
  fallback?: ReactNode;
  className?: string;
  priority?: boolean;
}

/**
 * Fills its positioned parent. Content images can come from any host the administrator enters, so
 * they are served as they are instead of through the optimizer, which needs a host allow-list.
 */
export function RemoteImage({ src, alt, fallback = null, className, priority }: RemoteImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) return fallback;
  return (
    <Image
      src={resolveAssetUrl(src)}
      alt={alt}
      fill
      unoptimized
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      className={cx("object-cover", className)}
      onError={() => setFailedSrc(src)}
    />
  );
}
