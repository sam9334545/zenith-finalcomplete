"use client";

/**
 * hooks/useCesium.ts
 *
 * Manages the singleton Cesium.Viewer instance across the app.
 * - Dynamically imports Cesium (SSR-safe, client-only)
 * - Sets Ion token before any viewer is created
 * - Provides a stable ref callback to attach to the DOM container
 * - Tracks viewer lifecycle: ready / loading / error
 * - Exposes a requestRender helper for use with requestRenderMode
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
  /** Stable ref callback — attach to the container div */
  containerRef: (el: HTMLDivElement | null) => void;
  /** The live Cesium.Viewer instance, or null before ready */
  viewer: CesiumViewer | null;
  /** Lifecycle status */
  status: CesiumStatus;
  /** Error message if status === "error" */
  error: string | null;
  /** Tell Cesium to render a new frame (required in requestRenderMode) */
  requestRender: () => void;
  /** Fly the camera to a lat/lng/height */
  flyTo: (lat: number, lng: number, height?: number) => void;
  /** Apply a render quality preset */
  setQuality: (quality: RenderQuality) => void;
}

/* ─── Hook ───────────────────────────────────────────────────────────────── */

export function useCesium(): UseCesiumReturn {
  const viewerRef   = useRef<CesiumViewer | null>(null);
  const containerEl = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<CesiumStatus>("idle");
  const [error, setError]   = useState<string | null>(null);
  /* Reactive viewer so consumers re-render when it becomes ready */
  const [viewerState, setViewerState] = useState<CesiumViewer | null>(null);

  /* Initialise Cesium once the container element is available */
  const init = useCallback(async (el: HTMLDivElement) => {
    if (viewerRef.current) return; // already initialised

    setStatus("initializing");
    setError(null);

    try {
      /* Dynamic import — keeps Cesium out of the SSR bundle */
      const Cesium = await import("cesium");

      /* Set Ion token before constructing the viewer */
      Cesium.Ion.defaultAccessToken = CESIUM_ION_TOKEN;

      /* Resolve SceneMode at runtime (not statically importable above) */
      const options = {
        ...CESIUM_VIEWER_OPTIONS,
        sceneMode: Cesium.SceneMode.SCENE3D,
        terrainProvider: await Cesium.createWorldTerrainAsync({
          requestWaterMask:   true,
          requestVertexNormals: true,
        }).catch(() => undefined), // fallback: flat ellipsoid terrain
      };

      const viewer = new Cesium.Viewer(el, options);
      viewerRef.current = viewer;

      /* Apply post-construction scene defaults — pass Cesium module directly
         so applySceneDefaults doesn't rely on window.Cesium (not yet set) */
      applySceneDefaults(viewer, Cesium);

      /* Temporarily disable default double-click tracking */
      viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
        Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK
      );

      /* Expose Cesium globally for layer components that need it */
      (window as any).Cesium = Cesium;
      (window as any).CesiumViewer = viewer;

      /* Force rendering on clock ticks if the clock is playing, solving the static rendering issue in requestRenderMode */
      viewer.clock.onTick.addEventListener((clock: any) => {
        if (clock.shouldAnimate) {
          viewer.scene.requestRender();
        }
      });

      viewerRef.current = viewer;
      setViewerState(viewer);
      setStatus("ready");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to initialise Cesium";
      console.error("[useCesium] init error:", err);
      setError(msg);
      setStatus("error");
    }
  }, []);

  /* Stable ref callback — called by React when the container mounts/unmounts */
  const containerRef = useCallback(
    (el: HTMLDivElement | null) => {
      containerEl.current = el;
      if (el && !viewerRef.current) {
        init(el);
      }
    },
    [init]
  );

  /* Destroy viewer on component unmount */
  useEffect(() => {
    return () => {
      const w = window as any;
      if (viewerRef.current) {
        if (w.CesiumViewer === viewerRef.current) {
          delete w.CesiumViewer;
        }
        if (!viewerRef.current.isDestroyed()) {
          viewerRef.current.destroy();
        }
        viewerRef.current = null;
      }
    };
  }, []);

  /* ── Stable action helpers ─────────────────────────────────────────────── */

  const requestRender = useCallback(() => {
    viewerRef.current?.scene.requestRender();
  }, []);

  const flyTo = useCallback(
    async (lat: number, lng: number, height = 800_000) => {
      const viewer = viewerRef.current;
      if (!viewer) return;

      const Cesium = await import("cesium");
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lng, lat, height),
        orientation: {
          heading: 0,
          pitch:   -Math.PI / 2,
          roll:    0,
        },
        duration: 2,
        easingFunction: Cesium.EasingFunction.CUBIC_IN_OUT,
      });
    },
    []
  );

  const setQuality = useCallback(async (quality: RenderQuality) => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    const settings = RENDER_QUALITY_SETTINGS[quality];
    const Cesium   = await import("cesium");

    viewer.resolutionScale                = settings.resolutionScale;
    viewer.scene.globe.maximumScreenSpaceError = settings.maximumScreenSpaceError;
    viewer.scene.postProcessStages.fxaa.enabled = settings.fxaa;
    (viewer as any).msaaSamples           = settings.msaaSamples;
    viewer.scene.requestRender();
  }, []);

  return {
    containerRef,
    viewer:   viewerState,
    status,
    error,
    requestRender,
    flyTo,
    setQuality,
  };
}
