"use client";

/**
 * components/layout/CelestialEyeShell.tsx — Zenith V2.0
 *
 * Render order:
 *   1. AppShell (z-index 0) — mounts immediately so Cesium starts loading
 *   2. HeroSection (z-index 40) — transparent overlay on top of globe
 *
 * When "Enter Observatory" is clicked, the hero fades out revealing the
 * already-loaded Cesium globe underneath. Zero perceived loading time.
 */

import React, { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { HeroSection } from "@/features/hero/HeroSection";
import { AppShell } from "@/components/layout/AppShell";

export function CelestialEyeShell() {
  const [entered, setEntered] = useState(false);

  return (
    <>
      {/* AppShell mounts immediately at z-0 — Cesium starts loading */}
      <div className="fixed inset-0 z-0">
        <AppShell heroMode={!entered} />
      </div>

      {/* Hero overlay on top — fades away on enter */}
      <AnimatePresence mode="wait">
        {!entered && (
          <HeroSection onEnter={() => setEntered(true)} />
        )}
      </AnimatePresence>
    </>
  );
}
