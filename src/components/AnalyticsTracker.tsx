"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { TrackedPagePath } from "@/types/roofera";

const TRACKED_PATHS = new Set<TrackedPagePath>([
  "/",
  "/select",
  "/contact",
  "/admin",
]);

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (!TRACKED_PATHS.has(pathname as TrackedPagePath)) return;
    if (lastTrackedRef.current === pathname) return;

    lastTrackedRef.current = pathname;

    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "page_view",
        target: pathname,
      }),
    }).catch(() => {
      // Non-blocking telemetry failure should not interrupt UX
    });
  }, [pathname]);

  return null;
}
