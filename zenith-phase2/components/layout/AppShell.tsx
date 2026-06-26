"use client";

/**
 * components/layout/AppShell.tsx
 *
 * Main application shell. Composes:
 *   - Navbar (fixed top)
 *   - CesiumGlobe (fills remaining viewport)
 *   - SidePanel (fixed right, desktop)
 *   - BottomSheet slot (mobile, rendered by page)
 *
 * Manages panel open/close state and passes location context down.
 */

import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Navbar } from "./Navbar";
import { SidePanel, type PanelTab } from "./SidePanel";
import { CesiumGlobe } from "@/features/globe/CesiumGlobe";
import type { Viewer } from "cesium";

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface AppShellProps {
  /** Content rendered inside the SidePanel per active tab */
  panelContent?: React.ReactNode;
  /** Overlay content rendered above the globe (e.g. Zenith Score card) */
  globeOverlay?: React.ReactNode;
  /** Mobile bottom sheet content */
  bottomSheetContent?: React.ReactNode;
  /** Layer children passed through to CesiumGlobe (ISS, satellite layers) */
  globeChildren?: React.ReactNode;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function AppShell({
  panelContent,
  globeOverlay,
  bottomSheetContent,
  globeChildren,
}: AppShellProps) {
  const [isPanelOpen, setIsPanelOpen]     = useState(true);
  const [activeTab, setActiveTab]         = useState<PanelTab>("score");
  const [isLive, setIsLive]               = useState(false);
  const [locationName, setLocationName]   = useState("Jamshedpur, IN");
  const [viewer, setViewer]               = useState<Viewer | null>(null);

  /* Panel width used for globe right-margin transition */
  const panelWidth = 380;

  const handleGlobeReady = useCallback((v: Viewer) => {
    setViewer(v);
    setIsLive(true);
  }, []);

  const handleTabChange = useCallback((tab: PanelTab) => {
    setActiveTab(tab);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-void-950">
      {/* ── Navbar ────────────────────────────────────────────────────── */}
      <Navbar
        locationName={locationName}
        isLive={isLive}
        onOpenSettings={() => {
          /* TODO: open settings sheet */
        }}
        onOpenLocationPicker={() => {
          /* TODO: open location picker modal */
        }}
      />

      {/* ── Main area (below navbar) ───────────────────────────────────── */}
      <div className="relative flex-1 min-h-0 mt-14">

        {/* ── Globe canvas — always full-width, right margin on desktop ── */}
        <motion.div
          className="absolute inset-0"
          animate={{
            right: isPanelOpen ? `${panelWidth}px` : "0px",
          }}
          transition={{ type: "spring", damping: 28, stiffness: 280 }}
          style={{ right: isPanelOpen ? `${panelWidth}px` : 0 }}
        >
          <CesiumGlobe
            onReady={handleGlobeReady}
            className="w-full h-full"
          >
            {globeChildren}
          </CesiumGlobe>

          {/* ── Globe overlay cards (Score, Location pin, etc.) ───────── */}
          {globeOverlay && (
            <div className="absolute inset-0 pointer-events-none">
              {globeOverlay}
            </div>
          )}

          {/* ── Coordinates HUD (bottom-left) ───────────────────────── */}
          <CoordinatesHUD />
        </motion.div>

        {/* ── Side Panel (desktop only) ─────────────────────────────── */}
        <SidePanel
          isOpen={isPanelOpen}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onClose={() => setIsPanelOpen((v) => !v)}
        >
          {panelContent}
        </SidePanel>

        {/* ── Mobile bottom sheet slot ──────────────────────────────── */}
        {bottomSheetContent && (
          <div className="md:hidden absolute bottom-0 inset-x-0 z-drawer pointer-events-auto">
            {bottomSheetContent}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Coordinates HUD ────────────────────────────────────────────────────── */

/**
 * Small live coordinate/altitude readout in the bottom-left of the globe.
 * Reads from the Cesium camera position on pointer move.
 */
function CoordinatesHUD() {
  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
    alt: number;
  } | null>(null);

  /* Attach Cesium camera change listener once viewer mounts */
  React.useEffect(() => {
    let viewer: any = null;
    let handler: any = null;

    const tryAttach = () => {
      const w = window as any;
      if (!w.Cesium) return;

      // Poll for the viewer on the window (set by useCesium)
      const timerId = setInterval(() => {
        // Find Cesium widgets
        const widgets = document.querySelectorAll(".cesium-widget");
        if (widgets.length === 0) return;
        clearInterval(timerId);

        // Approximate from camera after move
        document.addEventListener("mousemove", () => {
          /* Coordinate reading requires access to the viewer ref.
             This is wired properly once useGlobe hook is available in parent. */
        });
      }, 500);
    };

    tryAttach();
    return () => {
      handler?.destroy?.();
    };
  }, []);

  return (
    <div
      className="absolute bottom-3 left-3 flex items-center gap-2
                 zenith-glass rounded-md px-2.5 py-1.5 pointer-events-none"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-aurora-500 animate-pulse" />
      <span className="zenith-coord">
        {coords
          ? `${coords.lat.toFixed(4)}°  ${coords.lng.toFixed(4)}°  ${(coords.alt / 1000).toFixed(0)} km`
          : "Globe active"}
      </span>
    </div>
  );
}
