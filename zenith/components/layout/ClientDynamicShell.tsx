"use client";

import dynamic from "next/dynamic";
import { GlobeLoadingFallback } from "@/components/common/GlobeLoadingFallback";

const CelestialEyeShellDynamic = dynamic(
  () => import("@/components/layout/CelestialEyeShell").then((mod) => mod.CelestialEyeShell),
  { ssr: false, loading: () => <GlobeLoadingFallback /> }
);

export function ClientDynamicShell() {
  return <CelestialEyeShellDynamic />;
}
