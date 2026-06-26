"use client";

/**
 * hooks/useCesium.ts — Zenith V2.0
 *
 * Manages the singleton Cesium.Viewer instance.
 * V2.0 additions:
 *   - Continuous render mode (no requestRenderMode) for auto-orbit
 *   - Auto-orbit: slow camera rotation around globe (idle mode)
 *   - Exposes startOrbit() / stopOrbit() for camera mode system
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { Viewer as CesiumViewer } from "cesium";
import {
  CESIUM_ION_TOKEN,
  CESIUM_VIEWER_OPTIONS,
  applySceneDefaults,
  RENDER_QUALITY_SETTINGS,
  type RenderQuality,
} from "@/config/cesium.config";

/* ─── Types ──────────────────────────────────────────────────────────────── */

export type CesiumStatus = "idle" | "initializing" | "ready" | "error";

export interface UseCesiumReturn {
  containerRef:  (el: HTMLDivElement | null) => void;
  viewer:        CesiumViewer | null;
  status:        CesiumStatus;
  error:         string | null;
  requestRender: () => void;
  flyTo:         (lat: number, lng: number, height?: number) => void;
  setQuality:    (quality: RenderQuality) => void;
  startOrbit:    () => void;
  stopOrbit:     () => void;
  isOrbiting:    boolean;
}

/* ─── Hook ───────────────────────────────────────────────────────────────── */

export function useCesium(): UseCesiumReturn {
  const viewerRef    = useRef<CesiumViewer | null>(null);
  const containerEl  = useRef<HTMLDivElement | null>(null);
  const orbitRafRef  = useRef<number | null>(null);
  const orbitAngle   = useRef<number>(0);

  const [status,     setStatus]     = useState<CesiumStatus>("idle");
  const [error,      setError]      = useState<string | null>(null);
  const [isOrbiting, setIsOrbiting] = useState(false);

  /* ── Initialise Cesium ──────────────────────────────────────────────── */

  const init = useCallback(async (el: HTMLDivElement) => {
    if (viewerRef.current) return;

    setStatus("initializing");
    setError(null);

    try {
      const Cesium = await import("cesium");

      let terrainProvider;
      if (CESIUM_ION_TOKEN && CESIUM_ION_TOKEN !== "") {
        Cesium.Ion.defaultAccessToken = CESIUM_ION_TOKEN;
        terrainProvider = await Cesium.createWorldTerrainAsync({
          requestWaterMask:     true,
          requestVertexNormals: true,
        }).catch(() => undefined);
      } else {
        console.warn("CESIUM_ION_TOKEN is missing. Falling back to default ellipsoid terrain.");
      }

      const clock = new Cesium.Clock({
        clockStep: Cesium.ClockStep.SYSTEM_CLOCK,
      });

      const options: any = {
        ...CESIUM_VIEWER_OPTIONS,
        sceneMode: Cesium.SceneMode.SCENE3D,
        clockViewModel: new Cesium.ClockViewModel(clock),
      };
      if (terrainProvider) {
        options.terrainProvider = terrainProvider;
      }

      const viewer = new Cesium.Viewer(el, options);
      viewerRef.current = viewer;

      /* Apply V2 scene defaults (HDR, lighting, bloom, etc.) */
      applySceneDefaults(viewer);

      /* Add NASA Black Marble (Asset ID 3812) night lights for city illumination */
      if (CESIUM_ION_TOKEN && CESIUM_ION_TOKEN !== "") {
        Cesium.IonImageryProvider.fromAssetId(3812)
          .then((provider) => {
            if (viewer && !viewer.isDestroyed()) {
              viewer.imageryLayers.addImageryProvider(provider);
            }
          })
          .catch((e) => console.warn("Failed to load NASA Black Marble night lights:", e));
      }

      /* Enable advanced Earth visuals */
      viewer.scene.globe.enableLighting = true;
      viewer.scene.globe.showGroundAtmosphere = true;

      /* Add atmospheric volumetric clouds */
      if (viewer && !viewer.isDestroyed()) {
        const clouds = viewer.scene.primitives.add(new Cesium.CloudCollection());
        for (let i = 0; i < 25; i++) {
          const lat = -40 + Math.random() * 80;
          const lng = -180 + Math.random() * 360;
          const height = 8000 + Math.random() * 4000;
          clouds.add({
            position: Cesium.Cartesian3.fromDegrees(lng, lat, height),
            scale: new Cesium.Cartesian2(40000 + Math.random() * 20000, 20000 + Math.random() * 10000),
            slice: 0.35 + Math.random() * 0.3,
            brightness: 0.85 + Math.random() * 0.15,
          });
        }
      }

      /* Set smooth inertia camera settings */
      viewer.scene.screenSpaceCameraController.inertiaSpin = 0.88;
      viewer.scene.screenSpaceCameraController.inertiaTranslate = 0.88;
      viewer.scene.screenSpaceCameraController.inertiaZoom = 0.82;

      /* Remove default double-click tracking */
      viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
        Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK
      );

      /* Expose Cesium globally for helpers */
      (window as any).Cesium       = Cesium;
      (window as any).CESIUM_VIEWER = viewer;

      setStatus("ready");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to initialise Cesium";
      console.error("[useCesium] init error:", err);
      setError(msg);
      setStatus("error");
    }
  }, []);

  /* ── Container ref callback ─────────────────────────────────────────── */

  const containerRef = useCallback(
    (el: HTMLDivElement | null) => {
      containerEl.current = el;
      if (el && !viewerRef.current) {
        init(el);
      }
    },
    [init]
  );

  /* ── Action helpers ─────────────────────────────────────────────────── */

  const requestRender = useCallback(() => {
    viewerRef.current?.scene.requestRender();
  }, []);

  const flyTo = useCallback(
    async (lat: number, lng: number, height = 800_000) => {
      const viewer = viewerRef.current;
      if (!viewer) return;

      /* Stop orbiting when user requests a specific flyTo */
      if (orbitRafRef.current) {
        cancelAnimationFrame(orbitRafRef.current);
        orbitRafRef.current = null;
        setIsOrbiting(false);
      }

      const Cesium = await import("cesium");
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lng, lat, height),
        orientation: {
          heading: 0,
          pitch:   -Math.PI / 2,
          roll:    0,
        },
        duration:        2.5,
        easingFunction:  Cesium.EasingFunction.CUBIC_IN_OUT,
      });
    },
    []
  );

  const setQuality = useCallback(async (quality: RenderQuality) => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    const settings = RENDER_QUALITY_SETTINGS[quality];
    const Cesium   = await import("cesium");

    viewer.resolutionScale                              = settings.resolutionScale;
    viewer.scene.globe.maximumScreenSpaceError          = settings.maximumScreenSpaceError;
    viewer.scene.postProcessStages.fxaa.enabled         = settings.fxaa;
    (viewer as any).msaaSamples                         = settings.msaaSamples;
    viewer.scene.requestRender();
  }, []);

  /* ── Auto-orbit ─────────────────────────────────────────────────────── */

  const startOrbit = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (orbitRafRef.current) cancelAnimationFrame(orbitRafRef.current);

    const ORBIT_SPEED = 0.00008; /* radians per frame — very slow, cinematic */

    const tick = () => {
      const v = viewerRef.current;
      if (!v || v.isDestroyed()) return;

      orbitAngle.current += ORBIT_SPEED;

      const camera = v.camera;
      const pos    = camera.position;

      const Cesium = (window as any).Cesium;
      if (!Cesium) return;

      /* Rotate camera heading while keeping pitch and position constant */
      camera.setView({
        destination: pos,
        orientation: {
          heading: orbitAngle.current,
          pitch:   -Math.PI / 2.2,
          roll:    0,
        },
      });

      orbitRafRef.current = requestAnimationFrame(tick);
    };

    setIsOrbiting(true);
    orbitRafRef.current = requestAnimationFrame(tick);
  }, []);

  const stopOrbit = useCallback(() => {
    if (orbitRafRef.current) {
      cancelAnimationFrame(orbitRafRef.current);
      orbitRafRef.current = null;
    }
    setIsOrbiting(false);
  }, []);

  /* ── Destroy on unmount ─────────────────────────────────────────────── */

  useEffect(() => {
    return () => {
      if (orbitRafRef.current) cancelAnimationFrame(orbitRafRef.current);
      if (viewerRef.current && !viewerRef.current.isDestroyed()) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, []);

  /* ── Expose orbit controls on window ────────────────────────────────── */

  useEffect(() => {
    if (status === "ready" && viewerRef.current) {
      (window as any).stopOrbit = stopOrbit;
      (window as any).startOrbit = startOrbit;
    }
    return () => {
      if (typeof window !== "undefined") {
        delete (window as any).stopOrbit;
        delete (window as any).startOrbit;
      }
    };
  }, [status, stopOrbit, startOrbit]);

  return {
    containerRef,
    viewer: viewerRef.current,
    status,
    error,
    requestRender,
    flyTo,
    setQuality,
    startOrbit,
    stopOrbit,
    isOrbiting,
  };
}
