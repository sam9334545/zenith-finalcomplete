"use client";

/**
 * components/layout/AppShell.tsx
 *
 * NASA Mission Control-style shell with 4-zone UI:
 *   - Zone 1: TopControlBar (fixed top, UTC clock, mode switcher, live controls)
 *   - Zone 2: LeftOperationsPanel (scientific layer controls, opacity, status indicators)
 *   - Zone 3: CenterViewer (CesiumGlobe + underlaid ThreeGlobeFallback)
 *   - Zone 4: RightPanel (telemetry panels & Cosmic Story AI)
 *
 * Interaction layer:
 *   - HoverTooltip: glassmorphism card on entity hover
 *   - ObjectDetailPanel: slide-in drawer on entity click
 *   - SearchOverlay: Ctrl+K command palette with fly-to
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { TopControlBar, type ExplorerMode } from "./TopControlBar";
import { LeftOperationsPanel, DEFAULT_FULL_LAYER_STATE, type FullLayerState } from "./LeftOperationsPanel";
import { RightPanelContent } from "./RightPanelContent";
import { ExplorerNav } from "./ExplorerNav";
import { FeatureDrawer } from "./FeatureDrawer";
import { CesiumGlobe } from "@/features/globe/CesiumGlobe";
import { IssLayer } from "@/features/globe/IssLayer";
import { SatelliteLayer } from "@/features/globe/SatelliteLayer";
import { PlanetLayer } from "@/features/globe/PlanetLayer";
import { ConstellationLayer } from "@/features/globe/ConstellationLayer";
import { OrbitPathLayer } from "@/features/globe/OrbitPathLayer";
import { ObserverPinLayer } from "@/features/globe/ObserverPinLayer";
import { LocationPicker } from "@/components/common/LocationPicker";
import { SettingsDialog } from "@/components/common/SettingsDialog";
import { HoverTooltip } from "@/components/explorer/HoverTooltip";
import { ObjectDetailPanel } from "@/components/explorer/ObjectDetailPanel";
import { SearchOverlay } from "@/components/explorer/SearchOverlay";
import { QuickLaunchHub } from "@/components/explorer/QuickLaunchHub";
import { OnboardingTour } from "@/components/explorer/OnboardingTour";
import { useEntityPicker } from "@/hooks/useEntityPicker";
import { useCameraFollow, type FollowMode } from "@/hooks/useCameraFollow";
import { TimeControlBar } from "@/components/explorer/TimeControlBar";
import { CosmicRadar } from "@/components/explorer/CosmicRadar";
import { useSimulationClock } from "@/contexts/SimulationClockContext";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";
import { useAudio } from "@/hooks/useAudio";
import type { Viewer } from "cesium";

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface AppShellProps {
  /** Overlay content rendered above the globe */
  globeOverlay?: React.ReactNode;
  /** Mobile bottom sheet content */
  bottomSheetContent?: React.ReactNode;
  /** Layer children passed through to CesiumGlobe */
  globeChildren?: React.ReactNode;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function AppShell({
  globeOverlay,
  bottomSheetContent,
  globeChildren,
}: AppShellProps) {
  const { lat, lng, locationName, selectLocation } = useObserverLocation();
  const { playSelect } = useAudio();

  // Mode and layer states
  const [activeMode, setActiveMode]       = useState<ExplorerMode>("earth");
  const [layerState, setLayerState]       = useState<FullLayerState>(DEFAULT_FULL_LAYER_STATE);

  const [isPanelOpen, setIsPanelOpen]     = useState(true);
  const [isLive, setIsLive]               = useState(false);
  const [viewer, setViewer]               = useState<Viewer | null>(null);
  const { setViewer: setClockViewer } = useSimulationClock();
  const [followIss, setFollowIss]         = useState(false);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen]   = useState(false);
  const [searchOpen, setSearchOpen]       = useState(false);
  const [drawerOpen, setDrawerOpen]       = useState(false);

  // Entity picker — hover tooltip + click detail panel
  const { hoveredEntity, clickedEntity, mousePosition, clearClicked } =
    useEntityPicker(viewer as any);

  // Camera follow/track modes
  const [cameraFollowTarget, setCameraFollowTarget] = useState<any>(null);
  const [cameraFollowMode, setCameraFollowMode] = useState<FollowMode>("none");

  // Sync follow target when clickedEntity changes
  useEffect(() => {
    if (clickedEntity) {
      if (locationPickerOpen) {
        clearClicked();
        return;
      }
      playSelect(); // Play futuristic confirmation chime!
      setCameraFollowTarget(clickedEntity.raw);
      setCameraFollowMode("focus"); // start with smooth focus fly-to transition!
    } else {
      setCameraFollowTarget(null);
      setCameraFollowMode("none");
    }
  }, [clickedEntity, locationPickerOpen, clearClicked, playSelect]);

  useCameraFollow({
    viewer,
    targetEntity: cameraFollowTarget,
    followMode: cameraFollowMode,
    onModeChange: setCameraFollowMode,
  });

  // Map 14-layer state to Cesium's 5 default layer flags
  const cesiumLayers = useMemo(() => ({
    iss:            !!layerState.iss?.visible,
    satellites:     !!layerState.satellites?.visible,
    planets:        !!layerState.planets?.visible,
    constellations: !!layerState.constellations?.visible,
    orbitPaths:     !!layerState.orbitPaths?.visible,
  }), [layerState]);

  const handleCesiumLayersChange = useCallback((nextLayers: any) => {
    setLayerState((prev) => {
      const updated = { ...prev };
      Object.keys(nextLayers).forEach((key) => {
        if (updated[key]) {
          updated[key] = {
            ...updated[key],
            visible: nextLayers[key as keyof typeof nextLayers]
          };
        }
      });
      return updated;
    });
  }, []);

  const handleModeChange = useCallback((mode: ExplorerMode) => {
    setActiveMode(mode);
    setLayerState((prev) => {
      const next = { ...prev };
      // Auto-enable corresponding layer when switching to a mode
      if (mode === "iss") next.iss = { visible: true, opacity: prev.iss?.opacity ?? 100 };
      if (mode === "satellites") next.satellites = { visible: true, opacity: prev.satellites?.opacity ?? 100 };
      if (mode === "planets") next.planets = { visible: true, opacity: prev.planets?.opacity ?? 100 };
      if (mode === "constellations") next.constellations = { visible: true, opacity: prev.constellations?.opacity ?? 100 };
      if (mode === "meteors") {
        next.meteors = { visible: true, opacity: prev.meteors?.opacity ?? 100 };
        next.constellations = { visible: true, opacity: prev.constellations?.opacity ?? 100 };
      }
      if (mode === "asteroids") {
        next.asteroids = { visible: true, opacity: prev.asteroids?.opacity ?? 100 };
        next.satellites = { visible: true, opacity: prev.satellites?.opacity ?? 100 };
      }
      if (mode === "deep-space") next.deepSpace = { visible: true, opacity: prev.deepSpace?.opacity ?? 100 };
      if (mode === "aurora") next.aurora = { visible: true, opacity: prev.aurora?.opacity ?? 100 };
      return next;
    });
  }, []);

  /* Panel width used for globe right-margin transition */
  const panelWidth = 380;

  // Track first mount to skip fly-to on initial load
  const locationInitRef = useRef(false);
  const prevLatRef = useRef(lat);
  const prevLngRef = useRef(lng);

  const handleGlobeReady = useCallback((v: Viewer) => {
    setViewer(v);
    setClockViewer(v);
    setIsLive(true);
    // Mark that we have a globe; next location change will trigger fly-to
    locationInitRef.current = true;
  }, [setClockViewer]);

  // Phase 7 — Fly to new observer location whenever lat/lng changes (after initial load)
  useEffect(() => {
    if (!locationInitRef.current) return;  // globe not ready yet
    if (lat === prevLatRef.current && lng === prevLngRef.current) return; // no change
    prevLatRef.current = lat;
    prevLngRef.current = lng;

    const Cesium = (window as any).Cesium;
    const v = viewer as any;
    if (!Cesium || !v) return;
    try {
      v.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lng, lat, 1_800_000),
        duration: 2.6,
        easingFunction: Cesium.EasingFunction.QUARTIC_IN_OUT,
      });
    } catch {
      // ignore Cesium camera errors
    }
  }, [lat, lng, viewer]);

  // ── Fly-to helper (used by SearchOverlay) ──────────────────────────────
  const handleFlyTo = useCallback(
    (lat: number, lng: number, height: number, _entityId?: string) => {
      const Cesium = (window as any).Cesium;
      const v = viewer as any;
      if (!Cesium || !v) return;
      try {
        v.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(lng, lat, height),
          duration: 2.4,
          easingFunction: Cesium.EasingFunction.QUARTIC_IN_OUT,
        });
      } catch {
        // Silently ignore any Cesium camera errors
      }
    },
    [viewer]
  );

  // ── Ctrl+K → open search ──────────────────────────────────────────────
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).DEBUG_DISABLE_SATELLITES = false;
      (window as any).DEBUG_DISABLE_PLANETS = false;
      (window as any).DEBUG_DISABLE_CONSTELLATIONS = false;
      (window as any).DEBUG_DISABLE_ORBITS = false;
      (window as any).DEBUG_DISABLE_ISS = false;
    }
  }, []);

  // LEFT CLICK handler on Cesium Globe to pick coordinates when LocationPicker is open
  useEffect(() => {
    if (!viewer || !locationPickerOpen) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

    handler.setInputAction((click: any) => {
      try {
        const cartesian = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);
        if (cartesian) {
          const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
          const clickedLng = Cesium.Math.toDegrees(cartographic.longitude);
          const clickedLat = Cesium.Math.toDegrees(cartographic.latitude);

          // Fast fallback name instantly
          const fallbackName = `Coordinates (${clickedLat.toFixed(4)}, ${clickedLng.toFixed(4)})`;
          selectLocation(clickedLat, clickedLng, fallbackName);

          // Reverse geocoding search to resolve city name nicely
          fetch(`https://nominatim.openstreetmap.org/reverse?lat=${clickedLat}&lon=${clickedLng}&format=json&accept-language=en`)
            .then(res => res.json())
            .then(data => {
              if (data && data.display_name) {
                const address = data.address;
                const city = address.city || address.town || address.village || address.suburb || address.county;
                const country = address.country;
                const formattedName = city && country ? `${city}, ${country}` : data.display_name.split(",").slice(0, 3).join(",").trim();
                selectLocation(clickedLat, clickedLng, formattedName);
              }
            })
            .catch(() => {
              // keep fallback name
            });
        }
      } catch (err) {
        console.error("Globe pick coordinate error:", err);
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    return () => {
      handler.destroy();
    };
  }, [viewer, locationPickerOpen, selectLocation]);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-void-950">
      {/* ── Zone 1: Top Control Bar ───────────────────────────────────── */}
      <TopControlBar
        activeMode={activeMode}
        onModeChange={handleModeChange}
        isLive={isLive}
        onToggleLive={() => setIsLive((l) => !l)}
        locationName={locationName}
        onOpenLocationPicker={() => setLocationPickerOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* ── Zone 1b: Explorer Nav (persistent tab bar) ────────────────── */}
      <div className="fixed top-[52px] inset-x-0 z-[95]">
        <ExplorerNav
          activeMode={activeMode}
          onModeChange={handleModeChange}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenFeatureDrawer={() => setDrawerOpen(true)}
        />
      </div>

      {/* Main Workspace layout */}
      <div className="flex-1 relative flex" style={{ marginTop: "92px" }}>
        
        {/* ── Zone 2: Left Operations Panel (Scientific visibility control) ── */}
        <LeftOperationsPanel
          layerState={layerState}
          onChange={(key, val) => setLayerState((prev) => ({ ...prev, [key]: val }))}
        />

        {/* ── Zone 3: Center Viewer ────────────────────────────────────── */}
        <motion.div
          className="absolute inset-y-0 left-0"
          animate={{
            right: isPanelOpen ? `${panelWidth}px` : "0px",
          }}
          transition={{ type: "spring", damping: 28, stiffness: 280 }}
          style={{ right: isPanelOpen ? `${panelWidth}px` : 0 }}
        >
          <CesiumGlobe
            onReady={handleGlobeReady}
            layers={cesiumLayers}
            onChangeLayers={handleCesiumLayersChange}
            className="w-full h-full"
          >
            {globeChildren}
            <IssLayer followIss={followIss || (cameraFollowTarget?.id === "iss-marker" && cameraFollowMode === "track")} />
            <SatelliteLayer />
            <PlanetLayer />
            <ConstellationLayer />
            <OrbitPathLayer />
            <ObserverPinLayer />
          </CesiumGlobe>

          {/* Globe overlay cards (Score, Location pin, etc.) */}
          {globeOverlay && (
            <div className="absolute inset-0 pointer-events-none">
              {globeOverlay}
            </div>
          )}

          {/* Unified Bottom HUD stack */}
          <div 
            className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-40 pointer-events-none w-full max-w-[95vw] sm:max-w-max"
            style={{ marginBottom: "env(safe-area-inset-bottom, 0)" }}
          >
            {viewer && <TimeControlBar viewer={viewer} />}
            <QuickLaunchHub
              activeMode={activeMode}
              onModeChange={handleModeChange}
            />
          </div>

          {/* Cosmic Radar */}
          {viewer && (
            <CosmicRadar
              viewer={viewer}
              observerLat={lat}
              observerLng={lng}
              onFlyTo={handleFlyTo}
            />
          )}

          {/* Live Coordinates HUD */}
          <CoordinatesHUD />
        </motion.div>

      {/* ── Side Panel (right) adjusted for extra nav height ─────────── */}
      <motion.aside
          animate={{ x: isPanelOpen ? 0 : "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 280 }}
          className="fixed right-0 top-[92px] bottom-0 z-panel hidden md:flex flex-col border-l border-white/8"
          style={{ width: `${panelWidth}px`, background: "rgba(6, 8, 20, 0.92)", backdropFilter: "blur(16px)" }}
        >
          <div className="flex flex-col h-full">
            {/* Scrollable content area */}
            <div className="flex-1 overflow-y-auto p-4 custom-scroll scrollbar-thin">
              <RightPanelContent
                activeMode={activeMode}
                onFollowIss={() => setFollowIss((current) => !current)}
                isFollowingIss={followIss}
              />
            </div>
          </div>
        </motion.aside>

        {/* Floating panel toggle button */}
        <button
          onClick={() => setIsPanelOpen((v) => !v)}
          className="hidden md:flex fixed z-[60] right-0 top-1/2 -translate-y-1/2 items-center justify-center h-8 w-5 bg-slate-900 border border-white/10 border-r-0 rounded-l-md text-slate-500 hover:text-slate-200 transition-colors"
          style={{
            right: isPanelOpen ? `${panelWidth}px` : "0",
            transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          {isPanelOpen ? (
            <span className="text-[9px]">▶</span>
          ) : (
            <span className="text-[9px]">◀</span>
          )}
        </button>
      </div>

      {/* Mobile bottom sheet slot */}
      {bottomSheetContent && (
        <div className="md:hidden absolute bottom-0 inset-x-0 z-drawer pointer-events-auto">
          {bottomSheetContent}
        </div>
      )}

      {/* Feature Discovery Drawer */}
      <FeatureDrawer
        open={drawerOpen}
        activeMode={activeMode}
        onClose={() => setDrawerOpen(false)}
        onModeChange={handleModeChange}
      />

      {/* Dialogs */}
      <LocationPicker
        open={locationPickerOpen}
        onOpenChange={setLocationPickerOpen}
        location={{ lat, lng }}
        locationName={locationName}
        onSave={selectLocation}
      />

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />

      {/* ── Interaction Layer ─────────────────────────────────────────── */}
      {/* Hover tooltip (follows cursor) */}
      <HoverTooltip
        entity={hoveredEntity}
        mouseX={mousePosition.x}
        mouseY={mousePosition.y}
      />

      {/* Click-to-inspect detail panel */}
      <ObjectDetailPanel
        entity={clickedEntity}
        onClose={clearClicked}
        onFlyTo={handleFlyTo}
        followMode={cameraFollowMode}
        onFollowModeChange={setCameraFollowMode}
      />

      {/* Global search overlay (Ctrl+K) */}
      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onFlyTo={handleFlyTo}
        viewer={viewer}
      />

      {/* Onboarding tour — shown on first visit */}
      <OnboardingTour />
    </div>
  );
}

// ── Live Coordinates HUD ───────────────────────────────────────────────────

function CoordinatesHUD() {
  const textRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    let timerId: any = null;
    let registeredViewer: any = null;
    let onPostRenderListener: (() => void) | null = null;

    const tryAttach = () => {
      const w = window as any;
      timerId = setInterval(() => {
        const viewerInstance = w.CesiumViewer;
        if (viewerInstance && viewerInstance.camera) {
          clearInterval(timerId);
          timerId = null;

          let lastTime = 0;
          const updateCoords = () => {
            const now = performance.now();
            if (now - lastTime < 100) return; // Limit to 10 updates per second for performance
            lastTime = now;

            if (viewerInstance.isDestroyed()) return;
            const cam = viewerInstance.camera;
            if (!cam) return;
            const carto = viewerInstance.scene.globe.ellipsoid.cartesianToCartographic(cam.position);
            if (carto && textRef.current) {
              const lat = carto.latitude * (180 / Math.PI);
              const lng = carto.longitude * (180 / Math.PI);
              const alt = carto.height / 1000;
              textRef.current.textContent = `LAT: ${lat.toFixed(4)}° | LNG: ${lng.toFixed(4)}° | ALT: ${alt.toFixed(0)} km`;
            }
          };

          viewerInstance.scene.postRender.addEventListener(updateCoords);
          registeredViewer = viewerInstance;
          onPostRenderListener = updateCoords;
          updateCoords();
        }
      }, 500);
    };

    tryAttach();

    return () => {
      if (timerId) {
        clearInterval(timerId);
      }
      if (registeredViewer && onPostRenderListener && !registeredViewer.isDestroyed()) {
        try {
          registeredViewer.scene.postRender.removeEventListener(onPostRenderListener);
        } catch (e) {
          console.warn("[CoordinatesHUD] Failed to remove postRender listener:", e);
        }
      }
    };
  }, []);

  return (
    <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-slate-950/70 border border-white/10 backdrop-blur rounded-md px-2.5 py-1.5 pointer-events-none z-20">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
      <span ref={textRef} className="text-[10px] font-mono text-slate-300">
        SYSTEM: ONLINE
      </span>
    </div>
  );
}
