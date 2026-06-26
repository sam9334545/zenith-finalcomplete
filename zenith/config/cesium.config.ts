/**
 * config/cesium.config.ts
 * Cesium Ion token + all CesiumViewer default options.
 * Zenith V2.0 — maximum visual fidelity configuration.
 */

import type { Viewer } from "cesium";

/* ─── Ion Token ──────────────────────────────────────────────────────────── */

export const CESIUM_ION_TOKEN =
  process.env.NEXT_PUBLIC_CESIUM_ION_TOKEN ?? "";

/* ─── Default Viewer Construction Options ────────────────────────────────── */

export const CESIUM_VIEWER_OPTIONS = {
  /* Disable every built-in widget — Zenith provides its own UI */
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

  /* Request render mode — only re-render when scene changes */
  requestRenderMode:        false,   /* V2: disabled so auto-orbit works smoothly */
  maximumRenderTimeChange:  Infinity,

  /* Dynamic lighting for day/night terminator */
  shadows:                true,   /* shadows are expensive; lighting still works */

  /* Sky / atmosphere */
  skyBox:                 undefined,  /* Ion default star sphere */
  skyAtmosphere:          undefined,  /* enabled in applySceneDefaults */

  /* MSAA for sharper rendering */
  msaaSamples:            4,

  /* Terrain — replaced at runtime */
  terrainProvider:        undefined,
  sceneMode:              undefined,

  /* Credit container hidden via CSS */
  creditContainer:        undefined,
  creditViewport:         undefined,
} as const;

/* ─── Camera Defaults ────────────────────────────────────────────────────── */

/** Initial globe view: slightly tilted, centred on 20°N 60°E — reveals Asia/Europe/Africa */
export const CESIUM_DEFAULT_CAMERA = {
  destination: {
    longitude:  60.0,
    latitude:   20.0,
    height:     22_000_000,
  },
  orientation: {
    heading: 0,
    pitch:   -Math.PI / 2,
    roll:    0,
  },
} as const;

/* ─── Ion Asset IDs ──────────────────────────────────────────────────────── */

export const CESIUM_ASSETS = {
  worldTerrain: 1,
  bingAerial:   2,
  naturalEarth: 3845,
  blueMarble:   3812,
} as const;

/* ─── Render quality presets ─────────────────────────────────────────────── */

export type RenderQuality = "low" | "medium" | "high";

export const RENDER_QUALITY_SETTINGS: Record<
  RenderQuality,
  {
    resolutionScale:         number;
    maximumScreenSpaceError: number;
    fxaa:                    boolean;
    msaaSamples:             number;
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
    maximumScreenSpaceError: 0.5,
    fxaa:                    true,
    msaaSamples:             8,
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

export const DEFAULT_CLOCK_MULTIPLIER = 1;

/* ─── Scene config helpers ───────────────────────────────────────────────── */

/**
 * Apply post-construction scene settings that can't be set via viewer options.
 * V2.0: Maximum visual fidelity — HDR, atmospheric scattering, dynamic lighting.
 * Call once immediately after `new Cesium.Viewer(el, options)`.
 */
export function applySceneDefaults(viewer: Viewer): void {
  const { scene, camera } = viewer;
  const Cesium = (window as any).Cesium;

  /* ── HDR Rendering ─────────────────────────────────────────────────── */
  try {
    (scene as any).highDynamicRange = true;
  } catch { /* older Cesium versions may not support this */ }

  /* ── Sun & Moon ────────────────────────────────────────────────────── */
  scene.sun  = Cesium ? new Cesium.Sun()  : scene.sun;
  scene.moon = Cesium ? new Cesium.Moon() : scene.moon;

  /* ── Sky Atmosphere (cinematic blue limb glow) ─────────────────────── */
  if (scene.skyAtmosphere) {
    scene.skyAtmosphere.show                       = true;
    scene.skyAtmosphere.atmosphereLightIntensity   = 20.0;
    scene.skyAtmosphere.atmosphereRayleighCoefficient = Cesium?.Cartesian3?.fromElements(
      5.5e-6, 13.0e-6, 28.4e-6
    ) ?? scene.skyAtmosphere.atmosphereRayleighCoefficient;
  }

  /* ── Globe Lighting (day/night terminator) ─────────────────────────── */
  scene.globe.enableLighting             = true;
  scene.globe.atmosphereLightIntensity   = 15.0;
  scene.globe.nightFadeOutDistance       = 8_000_000;
  scene.globe.nightFadeInDistance        = 60_000_000;
  scene.globe.showGroundAtmosphere       = true;
  scene.globe.atmosphereMieCoefficient   = Cesium?.Cartesian3?.fromElements(
    0.003, 0.003, 0.003
  ) ?? scene.globe.atmosphereMieCoefficient;
  scene.globe.atmosphereRayleighCoefficient = Cesium?.Cartesian3?.fromElements(
    5.5e-6, 13.0e-6, 28.4e-6
  ) ?? scene.globe.atmosphereRayleighCoefficient;

  /* ── Stars ─────────────────────────────────────────────────────────── */
  if (scene.skyBox) {
    scene.skyBox.show = true;
  }

  /* ── Bloom Post-Processing ─────────────────────────────────────────── */
  try {
    const bloom = (scene as any).postProcessStages?.bloom;
    if (bloom) {
      bloom.enabled            = true;
      bloom.uniforms.glowOnly  = false;
      bloom.uniforms.contrast  = 128;
      bloom.uniforms.brightness = -0.3;
      bloom.uniforms.delta     = 1.0;
      bloom.uniforms.sigma     = 2.0;
      bloom.uniforms.stepSize  = 1.0;
    }
  } catch { /* optional */ }

  /* ── Fog — subtle, not obscuring ───────────────────────────────────── */
  scene.fog.enabled  = true;
  scene.fog.density  = 0.00015;

  /* ── Depth Testing ─────────────────────────────────────────────────── */
  scene.globe.depthTestAgainstTerrain = false;

  /* ── FXAA ──────────────────────────────────────────────────────────── */
  try {
    scene.postProcessStages.fxaa.enabled = true;
  } catch { /* optional */ }

  /* ── Camera limits ─────────────────────────────────────────────────── */
  scene.screenSpaceCameraController.minimumZoomDistance = 150_000;
  scene.screenSpaceCameraController.maximumZoomDistance = 80_000_000;

  /* ── Resolution — retina support ────────────────────────────────────── */
  viewer.resolutionScale = Math.min(window.devicePixelRatio, 2.0);

  /* ── Initial camera position ────────────────────────────────────────── */
  camera.setView({
    destination: Cesium?.Cartesian3?.fromDegrees(
      CESIUM_DEFAULT_CAMERA.destination.longitude,
      CESIUM_DEFAULT_CAMERA.destination.latitude,
      CESIUM_DEFAULT_CAMERA.destination.height
    ),
    orientation: CESIUM_DEFAULT_CAMERA.orientation,
  });
}
