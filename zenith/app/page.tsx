/**
 * app/page.tsx
 *
 * Zenith V2.0 — The Celestial Eye
 * Hero → Globe transition entry point.
 */

import { Suspense } from "react";
import type { Metadata } from "next";
import { ClientDynamicShell } from "@/components/layout/ClientDynamicShell";
import { GlobeLoadingFallback } from "@/components/common/GlobeLoadingFallback";

export const metadata: Metadata = {
  title: "Project Zenith — The Celestial Eye",
  description:
    "The world's most advanced personal astronomical observatory. Real-time ISS tracking, " +
    "Zenith Score V2, space weather, asteroid alerts, and deep space exploration.",
};

export default function HomePage() {
  return (
    <Suspense fallback={<GlobeLoadingFallback />}>
      <ClientDynamicShell />
    </Suspense>
  );
}
