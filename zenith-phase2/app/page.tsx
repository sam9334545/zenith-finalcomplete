/**
 * app/page.tsx
 * Single-page Celestial Eye experience — the globe + side panel.
 *
 * Server component wrapper: metadata, suspense boundary.
 * Client-heavy work delegated to AppShell (client component).
 */

import { Suspense } from "react";
import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { GlobeLoadingFallback } from "@/components/common/GlobeLoadingFallback";

export const metadata: Metadata = {
  title: "Zenith — Real-time Sky Intelligence",
};

export default function HomePage() {
  return (
    <Suspense fallback={<GlobeLoadingFallback />}>
      <AppShell />
    </Suspense>
  );
}
