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

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Navbar } from "./Navbar";
import { SidePanel, type PanelTab } from "./SidePanel";
import { CesiumGlobe } from "@/features/globe/CesiumGlobe";
import { CesiumGlobeProvider } from "@/features/globe/GlobeProvider";
import { IssLayer } from "@/features/globe/IssLayer";
import { SatelliteLayer } from "@/features/globe/SatelliteLayer";
import { PlanetLayer } from "@/features/globe/PlanetLayer";
import { ConstellationLayer } from "@/features/globe/ConstellationLayer";
import { OrbitPathLayer } from "@/features/globe/OrbitPathLayer";
import { CameraController, type CameraMode } from "@/features/globe/CameraController";
import { PlanetInfoCard } from "@/features/globe/PlanetInfoCard";
import { useIssPosition } from "@/hooks/useIss";
import { usePlanets } from "@/hooks/usePlanets";
import { IssPanel } from "@/components/iss/IssPanel";
import { ZenithScoreCard } from "@/features/zenith-score/ZenithScoreCard";
import { LocationPicker } from "@/components/common/LocationPicker";
import { SettingsDialog } from "@/components/common/SettingsDialog";
import {
  SatellitesPanel,
  PlanetsPanel,
  EventsPanel,
} from "@/components/layout/SidePanelContent";
import { SpaceWeatherPanel } from "@/features/space-weather/SpaceWeatherPanel";
import { MoonPhasePanel } from "@/features/moon/MoonPhasePanel";
import { AsteroidPanel } from "@/features/asteroids/AsteroidPanel";
import { MeteorPanel } from "@/features/meteors/MeteorPanel";
import { DeepSpacePanel } from "@/features/deep-space/DeepSpacePanel";
import { ObservatoryPanel } from "@/features/observatories/ObservatoryPanel";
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
  heroMode?: boolean;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function AppShell({
  panelContent,
  globeOverlay,
  bottomSheetContent,
  globeChildren,
  heroMode = false,
}: AppShellProps) {
  const STORAGE_KEY = "zenith:selected-location";

  const [isPanelOpen, setIsPanelOpen]     = useState(true);
  const [activeTab, setActiveTab]         = useState<PanelTab>("score");
  const [isLive, setIsLive]               = useState(false);
  const [locationName, setLocationName]   = useState("Jamshedpur, IN");
  const [location, setLocation] = useState({ lat: 22.8067, lng: 86.2029 });
  const [viewer, setViewer]               = useState<Viewer | null>(null);
  const [followIss, setFollowIss]         = useState(false);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen]   = useState(false);

  /* V2 additions */
  const [coords, setCoords]               = useState<{ lat: number; lng: number; alt: number } | null>(null);
  const [cameraMode, setCameraMode]       = useState<CameraMode>("earth-orbit");
  const [globeStatus, setGlobeStatus]     = useState<"idle" | "initializing" | "ready" | "error">("initializing");

  const { data: issData } = useIssPosition();

  // Sync followIss state with cameraMode
  useEffect(() => {
    if (followIss && cameraMode !== "iss-follow") {
      setCameraMode("iss-follow");
    } else if (!followIss && cameraMode === "iss-follow") {
      setCameraMode("earth-orbit");
    }
  }, [followIss, cameraMode]);

  useEffect(() => {
    if (cameraMode === "iss-follow") {
      setFollowIss(true);
    } else {
      setFollowIss(false);
    }
  }, [cameraMode]);

  // Track coordinates and update status when ready
  useEffect(() => {
    if (!viewer) return;
    setGlobeStatus("ready");

    const listener = () => {
      const camera = viewer.camera;
      const cartographic = camera.positionCartographic;
      if (cartographic) {
        const Cesium = (window as any).Cesium;
        if (!Cesium) return;
        const lat = Cesium.Math.toDegrees(cartographic.latitude);
        const lng = Cesium.Math.toDegrees(cartographic.longitude);
        const alt = cartographic.height;
        setCoords({ lat, lng, alt });
      }
    };

    viewer.camera.changed.addEventListener(listener);
    listener();

    return () => {
      viewer.camera.changed.removeEventListener(listener);
    };
  }, [viewer]);

  // Cinematic transition when heroMode goes false (Enter Observatory)
  useEffect(() => {
    if (!heroMode && viewer && globeStatus === "ready") {
      const Cesium = (window as any).Cesium;
      if (!Cesium) return;

      // Stop auto-orbiting immediately to prevent camera fights
      if (typeof window !== "undefined" && (window as any).stopOrbit) {
        (window as any).stopOrbit();
      }

      // Fly camera closer to the observer's location with tilted view
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(location.lng, location.lat - 6, 950_000),
        orientation: {
          heading: Cesium.Math.toRadians(0),
          pitch: Cesium.Math.toRadians(-32), // slanted cinematic angle looking at horizon
          roll: 0,
        },
        duration: 3.5,
        easingFunction: Cesium.EasingFunction.CUBIC_IN_OUT,
      });
    }
  }, [heroMode, viewer, globeStatus, location]);

  const [selectedPlanetName, setSelectedPlanetName] = useState<string | null>(null);
  const [selectedPlanetEntity, setSelectedPlanetEntity] = useState<any | null>(null);
  const [planetCardPos, setPlanetCardPos] = useState<{ x: number; y: number } | null>(null);

  const { data: planets } = usePlanets(location.lat, location.lng);

  const activePlanet = useMemo(() => {
    if (!selectedPlanetName || !planets) return null;
    return planets.find((p) => p.name.toLowerCase() === selectedPlanetName.toLowerCase()) || null;
  }, [selectedPlanetName, planets]);

  // Click handler to pick planets
  useEffect(() => {
    if (!viewer) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

    handler.setInputAction((clickEvent: any) => {
      const pickedObject = viewer.scene.pick(clickEvent.position);
      if (Cesium.defined(pickedObject) && pickedObject.id) {
        const entity = pickedObject.id;
        if (entity.id && entity.id.startsWith("planet-")) {
          let name = entity.name || entity.id;
          if (cleanNameStartsWithPlanet(name)) {
            name = name.replace("planet-", "");
          }
          const cleanName = name.split("-")[0];
          const capitalized = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
          setSelectedPlanetName(capitalized);
          setSelectedPlanetEntity(entity);
          return;
        }
      }
      setSelectedPlanetName(null);
      setSelectedPlanetEntity(null);
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    function cleanNameStartsWithPlanet(name: string): boolean {
      return name.startsWith("planet-");
    }

    return () => {
      handler.destroy();
    };
  }, [viewer]);

  // Dynamic screen tracking of selected planet entity
  useEffect(() => {
    if (!viewer || !selectedPlanetEntity) {
      setPlanetCardPos(null);
      return;
    }

    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const updatePosition = () => {
      const position = selectedPlanetEntity.position?.getValue(viewer.clock.currentTime);
      if (position) {
        const canvasCoords = viewer.scene.cartesianToCanvasCoordinates(position);
        if (canvasCoords) {
          const camera = viewer.camera;
          const occluder = new Cesium.EllipsoidalOccluder(Cesium.Ellipsoid.WGS84, camera.position);
          const isVisible = occluder.isPointVisible(position);
          if (isVisible) {
            setPlanetCardPos({ x: canvasCoords.x, y: canvasCoords.y });
          } else {
            setPlanetCardPos(null);
          }
        } else {
          setPlanetCardPos(null);
        }
      }
    };

    const removeListener = viewer.scene.postRender.addEventListener(updatePosition);
    updatePosition();

    return () => {
      removeListener();
    };
  }, [viewer, selectedPlanetEntity]);

  const handleFlyToPlanet = useCallback((latVal: number, lngVal: number, heightVal = 80000000) => {
    if (!viewer) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(lngVal, latVal, heightVal),
      duration: 3.5,
    });
  }, [viewer]);

  const panelContentNode = useMemo(() => {
    if (activeTab === "score") {
      return <ZenithScoreCard lat={location.lat} lng={location.lng} />;
    }

    if (activeTab === "space-weather") {
      return <SpaceWeatherPanel lat={location.lat} />;
    }

    if (activeTab === "moon") {
      return <MoonPhasePanel lat={location.lat} lng={location.lng} />;
    }

    if (activeTab === "iss") {
      return (
        <IssPanel
          onFollowClick={() => setFollowIss((current) => !current)}
          isFollowing={followIss}
        />
      );
    }

    if (activeTab === "satellites") {
      return <SatellitesPanel locationName={locationName} lat={location.lat} lng={location.lng} />;
    }

    if (activeTab === "planets") {
      return <PlanetsPanel locationName={locationName} lat={location.lat} lng={location.lng} />;
    }

    if (activeTab === "asteroids") {
      return <AsteroidPanel />;
    }

    if (activeTab === "meteors") {
      return <MeteorPanel />;
    }

    if (activeTab === "deep-space") {
      return <DeepSpacePanel />;
    }

    if (activeTab === "observatories") {
      return <ObservatoryPanel />;
    }

    if (activeTab === "events") {
      return <EventsPanel lat={location.lat} lng={location.lng} />;
    }

    return panelContent;
  }, [activeTab, panelContent, followIss, location.lat, location.lng, locationName]);

  /* Panel width used for globe right-margin transition */
  const panelWidth = 380;

  // Bind flyTo to window so that child cards (observatories) can pan the camera
  useEffect(() => {
    if (viewer && typeof window !== "undefined") {
      (window as any).CESIUM_VIEWER = viewer;
      (window as any).flyToCesium = (latVal: number, lngVal: number, heightVal = 5000000) => {
        const Cesium = (window as any).Cesium;
        if (!Cesium) return;
        viewer.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(lngVal, latVal, heightVal),
          duration: 3.0,
        });
      };
    }
  }, [viewer]);

  const handleGlobeReady = useCallback((v: Viewer) => {
    setViewer(v);
    setIsLive(true);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).DEBUG_DISABLE_SATELLITES = false;
      (window as any).DEBUG_DISABLE_PLANETS = false;
      (window as any).DEBUG_DISABLE_CONSTELLATIONS = false;
      (window as any).DEBUG_DISABLE_ORBITS = false;
      (window as any).DEBUG_DISABLE_ISS = false;
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as {
          lat: number;
          lng: number;
          name: string;
        };

        if (
          typeof parsed.lat === "number" &&
          typeof parsed.lng === "number" &&
          typeof parsed.name === "string"
        ) {
          setLocation({ lat: parsed.lat, lng: parsed.lng });
          setLocationName(parsed.name);
          return;
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    if (!navigator?.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationName(
          `Current location (${position.coords.latitude.toFixed(2)}, ${position.coords.longitude.toFixed(2)})`,
        );
      },
      () => {
        setLocationName("Jamshedpur, IN");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000 * 60 * 5,
        timeout: 10000,
      },
    );
  }, []);

  const handleTabChange = useCallback((tab: PanelTab) => {
    setActiveTab(tab);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-void-950">
      {/* ── Navbar ────────────────────────────────────────────────────── */}
      {!heroMode && (
        <Navbar
          locationName={locationName}
          isLive={isLive}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenLocationPicker={() => setLocationPickerOpen(true)}
          coords={coords}
          cameraMode={cameraMode}
          globeStatus={globeStatus}
        />
      )}

      {/* Globe occupies 100% of viewport with z-index 0 */}
      <div className="absolute inset-0 z-0">
        <CesiumGlobeProvider>
          <CesiumGlobe
            onReady={handleGlobeReady}
            className="w-full h-full"
          >
            {globeChildren}
            {!(typeof window !== "undefined" && (window as any).DEBUG_DISABLE_ISS) && <IssLayer followIss={followIss} />}
            {!(typeof window !== "undefined" && (window as any).DEBUG_DISABLE_SATELLITES) && <SatelliteLayer />}
            {!(typeof window !== "undefined" && (window as any).DEBUG_DISABLE_PLANETS) && <PlanetLayer />}
            {!(typeof window !== "undefined" && (window as any).DEBUG_DISABLE_CONSTELLATIONS) && <ConstellationLayer />}
            {!(typeof window !== "undefined" && (window as any).DEBUG_DISABLE_ORBITS) && <OrbitPathLayer />}

            {/* Camera Controller HUD (bottom-center) nested inside CesiumGlobe */}
            {!heroMode && (
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
                <CameraController
                  issLat={issData?.latitude}
                  issLng={issData?.longitude}
                  activeMode={cameraMode}
                  onModeChange={setCameraMode}
                />
              </div>
            )}
          </CesiumGlobe>

          {/* ── Globe overlay cards (Score, Location pin, etc.) ───────── */}
          {globeOverlay && (
            <div className="absolute inset-0 pointer-events-none">
              {globeOverlay}
            </div>
          )}

          {/* Planet Info Card overlay */}
          {!heroMode && activePlanet && (
            <PlanetInfoCard
              planet={activePlanet}
              position={planetCardPos}
              onClose={() => {
                setSelectedPlanetName(null);
                setSelectedPlanetEntity(null);
              }}
              onFlyTo={handleFlyToPlanet}
            />
          )}
        </CesiumGlobeProvider>
      </div>

      {/* ── Side Panel (desktop only) ─────────────────────────────── */}
      {!heroMode && (
        <SidePanel
          isOpen={isPanelOpen}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onClose={() => setIsPanelOpen((v) => !v)}
        >
          {panelContentNode}
        </SidePanel>
      )}

      {/* ── Mobile bottom sheet slot ──────────────────────────────── */}
      {!heroMode && bottomSheetContent && (
        <div className="md:hidden absolute bottom-0 inset-x-0 z-drawer pointer-events-auto">
          {bottomSheetContent}
        </div>
      )}

      <LocationPicker
        open={locationPickerOpen}
        onOpenChange={setLocationPickerOpen}
        location={location}
        locationName={locationName}
        onSave={(lat, lng, name) => {
          setLocation({ lat, lng });
          setLocationName(name);
          window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ lat, lng, name }),
          );
        }}
      />

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
    </div>
  );
}
