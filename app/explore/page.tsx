"use client";

import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { GlobeLoadingFallback } from "@/components/common/GlobeLoadingFallback";
import { SimulationClockProvider } from "@/contexts/SimulationClockContext";
import { ObserverLocationProvider } from "@/contexts/ObserverLocationContext";

export default function ExplorePage() {
  return (
    <Suspense fallback={<GlobeLoadingFallback />}>
      <ObserverLocationProvider>
        <SimulationClockProvider>
          <AppShell />
        </SimulationClockProvider>
      </ObserverLocationProvider>
    </Suspense>
  );
}

