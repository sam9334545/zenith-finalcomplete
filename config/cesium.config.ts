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
  maximumRenderTimeChange: 1 / 60,   /* 60 fps cap in request mode */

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

  /* Phase 3: MSAA 8x for premium anti-aliasing on satellite points & orbit lines */
  msaaSamples:            8,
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
export function applySceneDefaults(viewer: Viewer, Cesium: any): void {
  const { scene, camera } = viewer;

  // ── Phase 3: HDR rendering ─────────────────────────────────────────────────
  // Enables high dynamic range tone-mapping for richer sun/space contrast.
  try {
    (scene as any).highDynamicRange = true;
  } catch {
    // Not all Cesium builds expose HDR; fail gracefully.
  }

  // ── Atmosphere & Lighting Overhaul ─────────────────────────────────────────
  if (scene.skyAtmosphere) {
    scene.skyAtmosphere.show = true;
    // Richer, deeper blue limb and more vivid scatter
    (scene.skyAtmosphere as any).brightnessShift  = 0.06;
    (scene.skyAtmosphere as any).saturationShift  = 0.20;
    (scene.skyAtmosphere as any).hueShift         = 0.0;
    // Boost atmosphere thickness to match a photo-realistic look
    (scene.skyAtmosphere as any).atmosphereLightIntensity = 15.0;
  }

  scene.globe.enableLighting           = true;
  scene.globe.atmosphereLightIntensity = 15.0;
  scene.globe.nightFadeOutDistance     = 5_000_000;
  scene.globe.nightFadeInDistance      = 45_000_000;
  scene.globe.showGroundAtmosphere     = true;
  (scene.globe as any).showOceanWaves  = true;
  // Higher tile detail for sharper continents at medium zoom
  scene.globe.maximumScreenSpaceError  = 1;

  if (Cesium?.Cartesian3?.fromElements) {
    // Tighten Rayleigh to give a purer sky-blue limb glow
    (scene.globe as any).atmosphereRayleighCoefficient =
      Cesium.Cartesian3.fromElements(0.0000055, 0.000013, 0.0000288);
    // Slight Mie for haze near horizon
    scene.globe.atmosphereMieCoefficient =
      Cesium.Cartesian3.fromElements(0.003, 0.003, 0.003);
    scene.globe.atmosphereMieAnisotropy = 0.9;
  }

  // ── Phase 3: Post-Processing (Bloom, FXAA) ─────────────────────────────────
  if (scene.postProcessStages) {
    if (scene.postProcessStages.bloom) {
      scene.postProcessStages.bloom.enabled = true;
      // Tuned for deep-space: tight bright-spot bloom without washing out the globe
      (scene.postProcessStages.bloom as any).uniforms.contrast   = 135;
      (scene.postProcessStages.bloom as any).uniforms.brightness = -0.3;
      (scene.postProcessStages.bloom as any).uniforms.delta      = 1.0;
      (scene.postProcessStages.bloom as any).uniforms.sigma      = 3.78;
      (scene.postProcessStages.bloom as any).uniforms.stepSize   = 1.0;
      (scene.postProcessStages.bloom as any).uniforms.glowOnly   = false;
    }
    // FXAA: always on for smooth satellite trails and orbit lines
    if (scene.postProcessStages.fxaa) {
      scene.postProcessStages.fxaa.enabled = true;
    }
  }

  // ── Phase 3: Resolution scale at full native ───────────────────────────────
  viewer.resolutionScale = 1.0;

  // ── Vibrant Milky Way Skybox ───────────────────────────────────────────────
  try {
    scene.skyBox = new Cesium.SkyBox({
      sources: {
        positiveX: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/cube/MilkyWay/dark-s_px.jpg",
        negativeX: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/cube/MilkyWay/dark-s_nx.jpg",
        positiveY: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/cube/MilkyWay/dark-s_py.jpg",
        negativeY: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/cube/MilkyWay/dark-s_ny.jpg",
        positiveZ: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/cube/MilkyWay/dark-s_pz.jpg",
        negativeZ: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/cube/MilkyWay/dark-s_nz.jpg",
      }
    });
    (scene.skyBox as any).show = true;
  } catch (e) {
    console.warn("[CesiumConfig] Failed to load custom Milky Way skybox, falling back:", e);
    if (scene.skyBox) scene.skyBox.show = true;
  }

  // ── 3D Rotating Clouds Shell ───────────────────────────────────────────────
  try {
    const cloudsEntity = viewer.entities.add({
      id: "earth-clouds",
      position: Cesium.Cartesian3.ZERO,
      ellipsoid: {
        radii: new Cesium.Cartesian3(6378137 + 15000, 6378137 + 15000, 6356752 + 15000),
        material: new Cesium.ImageMaterialProperty({
          image: "https://unpkg.com/three-globe/example/img/earth-clouds.png",
          transparent: true,
        }),
      },
    });

    scene.preUpdate.addEventListener(() => {
      try {
        const seconds = viewer.clock.currentTime.secondsOfDay;
        const angle   = (seconds / 21600) * 2 * Math.PI;
        cloudsEntity.orientation = Cesium.Transforms.headingPitchRollQuaternion(
          Cesium.Cartesian3.ZERO,
          new Cesium.HeadingPitchRoll(angle, 0, 0)
        );
      } catch {}
    });
  } catch (e) {
    console.warn("[CesiumConfig] Failed to initialize 3D rotating clouds layer:", e);
  }

  // ── Phase 3: Minimal fog — cleaner deep-space look ─────────────────────────
  scene.fog.enabled = true;
  scene.fog.density = 0.00005;  // ~4× less fog than before

  // ── Depth testing ─────────────────────────────────────────────────────────
  scene.globe.depthTestAgainstTerrain = false;

  // ── Camera limits ─────────────────────────────────────────────────────────
  scene.screenSpaceCameraController.minimumZoomDistance = 200_000;
  scene.screenSpaceCameraController.maximumZoomDistance = 50_000_000;

  // ── Initial camera position ───────────────────────────────────────────────
  if (Cesium?.Cartesian3?.fromDegrees) {
    camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(
        CESIUM_DEFAULT_CAMERA.destination.longitude,
        CESIUM_DEFAULT_CAMERA.destination.latitude,
        CESIUM_DEFAULT_CAMERA.destination.height
      ),
      orientation: CESIUM_DEFAULT_CAMERA.orientation,
    });
  }
}
