/**
 * config/cesium.config.ts
 * Cesium Ion token + all CesiumViewer default options.
 * Import this wherever a Cesium.Viewer is instantiated.
 */

import type { Viewer } from "cesium";

/* ─── Ion Token ──────────────────────────────────────────────────────────── */

export const CESIUM_ION_TOKEN =
  process.env.NEXT_PUBLIC_CESIUM_ION_TOKEN ?? "";

/* ─── Default Viewer Construction Options ────────────────────────────────── */

/**
 * All Cesium UI widgets are disabled here — Zenith provides its own UI.
 * Pass this object as the second argument to `new Cesium.Viewer(el, options)`.
 */
export const CESIUM_VIEWER_OPTIONS = {
  /* Disable every built-in widget */
  animation:              false,
  baseLayerPicker:        false,
  fullscreenButton:       false,
  vrButton:               false,
  geocoder:               false,
  homeButton:             false,
  infoBox:                false,
  sceneModePicker:        false,
  selectionIndicator:     false,
  timeline:               false,
  navigationHelpButton:   false,
  navigationInstructionsInitiallyVisible: false,
  projectionPicker:       false,

  /* Performance: single canvas compositing */
  requestRenderMode:      true,
  maximumRenderTimeChange: 1 / 30,   /* 30 fps max in request mode */

  /* No shadows by default (performance) */
  shadows:                false,

  /* Start in 3-D globe mode */
  sceneMode:              undefined,  /* resolved at runtime to Cesium.SceneMode.SCENE3D */

  /* Credit container is handled via CSS */
  creditContainer:        undefined,
  creditViewport:         undefined,

  /* Terrain — replaced at runtime with CesiumTerrainProvider from Ion */
  terrainProvider:        undefined,

  /* Sky / atmosphere */
  skyBox:                 undefined,  /* Ion default */
  skyAtmosphere:          undefined,  /* set to false in deep-space mode */

  /* MSAA for sharper satellite points */
  msaaSamples:            4,
} as const;

/* ─── Camera Defaults ────────────────────────────────────────────────────── */

/** Initial globe view: a slightly tilted overview centred on 0°N 80°E */
export const CESIUM_DEFAULT_CAMERA = {
  destination: {
    longitude:  80.0,
    latitude:   20.0,
    height:     18_000_000, /* 18 000 km — comfortably see the whole globe */
  },
  orientation: {
    heading: 0,
    pitch:   -Math.PI / 2,
    roll:    0,
  },
} as const;

/* ─── Ion Asset IDs ──────────────────────────────────────────────────────── */

export const CESIUM_ASSETS = {
  /** Cesium World Terrain (ID 1) */
  worldTerrain:    1,
  /** Bing Maps Aerial (default Ion imagery) */
  bingAerial:      2,
  /** Natural Earth II (offline-friendly fallback) */
  naturalEarth:    3845,
  /** Blue Marble (night lights layer available as custom asset) */
  blueMarble:      3812,
} as const;

/* ─── Render quality presets ─────────────────────────────────────────────── */

export type RenderQuality = "low" | "medium" | "high";

export const RENDER_QUALITY_SETTINGS: Record<
  RenderQuality,
  {
    resolutionScale:      number;
    maximumScreenSpaceError: number;
    fxaa:                 boolean;
    msaaSamples:          number;
  }
> = {
  low: {
    resolutionScale:         0.6,
    maximumScreenSpaceError: 4,
    fxaa:                    false,
    msaaSamples:             1,
  },
  medium: {
    resolutionScale:         0.85,
    maximumScreenSpaceError: 2,
    fxaa:                    true,
    msaaSamples:             2,
  },
  high: {
    resolutionScale:         1.0,
    maximumScreenSpaceError: 1,
    fxaa:                    true,
    msaaSamples:             4,
  },
};

/* ─── Layer z-order constants ────────────────────────────────────────────── */

export const LAYER_ORDER = {
  terrain:        0,
  imagery:        1,
  lightPollution: 2,
  constellations: 3,
  orbits:         4,
  planets:        5,
  satellites:     6,
  iss:            7,
} as const;

/* ─── Clock tick rate ────────────────────────────────────────────────────── */

/** Default simulation clock multiplier (1 = real time) */
export const DEFAULT_CLOCK_MULTIPLIER = 1;

/* ─── Scene config helpers ───────────────────────────────────────────────── */

/**
 * Apply post-construction scene settings that can't be set via viewer options.
 * Call this once immediately after `new Cesium.Viewer(el, options)`.
 */
export function applySceneDefaults(viewer: Viewer): void {
  const { scene, camera } = viewer;

  /* Atmosphere */
  scene.skyAtmosphere.show               = true;
  scene.globe.enableLighting             = true;
  scene.globe.atmosphereLightIntensity   = 10;
  scene.globe.nightFadeOutDistance       = 10_000_000;
  scene.globe.nightFadeInDistance        = 50_000_000;
  scene.globe.showGroundAtmosphere       = true;
  scene.globe.atmosphereMieCoefficient   = 0.006;

  /* Stars */
  if (scene.skyBox) {
    scene.skyBox.show = true;
  }

  /* Fog */
  scene.fog.enabled   = true;
  scene.fog.density   = 0.0002;

  /* Depth test against terrain for accurate satellite/ISS rendering */
  scene.globe.depthTestAgainstTerrain = false;

  /* Camera limits */
  scene.screenSpaceCameraController.minimumZoomDistance = 200_000;
  scene.screenSpaceCameraController.maximumZoomDistance = 50_000_000;

  /* Initial camera position */
  camera.setView({
    destination: (window as any).Cesium?.Cartesian3?.fromDegrees(
      CESIUM_DEFAULT_CAMERA.destination.longitude,
      CESIUM_DEFAULT_CAMERA.destination.latitude,
      CESIUM_DEFAULT_CAMERA.destination.height
    ),
    orientation: CESIUM_DEFAULT_CAMERA.orientation,
  });
}
