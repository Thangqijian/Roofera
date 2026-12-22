"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  tone?: "light" | "dark";
  ariaHidden?: boolean;
  fallback?: ReactNode;
}

export function SmartImage({
  src,
  alt,
  className = "h-full w-full object-cover",
  containerClassName = "relative h-full w-full overflow-hidden",
  tone = "light",
  ariaHidden = false,
  fallback,
}: SmartImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (!src || failed) {
    if (fallback) return <>{fallback}</>;
    return (
      <div
        className={`${containerClassName} flex items-center justify-center ${
          tone === "dark" ? "bg-[#0F2447]" : "bg-slate-200"
        }`}
        aria-hidden="true"
      />
    );
  }

  return (
    <div className={containerClassName}>
      {/* Animated Shimmer Skeleton while downloading */}
      {!loaded && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 z-0 ${
            tone === "dark" ? "skeleton-shimmer-dark" : "skeleton-shimmer"
          }`}
        />
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        aria-hidden={ariaHidden || undefined}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
        className={`${className} transition-opacity duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
