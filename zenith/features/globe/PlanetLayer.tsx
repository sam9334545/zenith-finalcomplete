"use client";

/**
 * features/globe/PlanetLayer.tsx — Zenith V3.0 Rebuild
 *
 * Upgraded planet rendering:
 *   - Sun + all 8 planets rendered as true 3D Ellipsoid primitives
 *   - Translucent atmospheric glow shells for each body
 *   - Detailed 3D geocentric orbital path rings around the Earth
 *   - Saturn rendered with its characteristic tilted rings
 *   - Logarithmic scaling for distance and sizes to fit zoom constraints
 *   - Interactive Space Grotesk labels and description cards
 */

import { useEffect } from "react";
import { useGlobe } from "./GlobeProvider";
import { usePlanets } from "@/hooks/usePlanets";
import { safeColor, safeColorProp, safeColorMaterial } from "./safeColor";

/* ─── Planet visual config ───────────────────────────────────────────────── */

interface PlanetConfig {
  color:     string;
  glowColor: string;
  inclination: number;
  hasRing:   boolean;
}

const PLANET_CONFIG: Record<string, PlanetConfig> = {
  Sun:     { color: "#ffd700", glowColor: "#ffaa00", inclination: 0.0,   hasRing: false },
  Mercury: { color: "#9e9e9e", glowColor: "#7d7d7d", inclination: 7.0,   hasRing: false },
  Venus:   { color: "#e5c158", glowColor: "#cfa53c", inclination: 3.39,  hasRing: false },
  Earth:   { color: "#00e5ff", glowColor: "#7b61ff", inclination: 0.0,   hasRing: false },
  Mars:    { color: "#f44336", glowColor: "#d32f2f", inclination: 1.85,  hasRing: false },
  Jupiter: { color: "#ffb74d", glowColor: "#ffa726", inclination: 1.3,   hasRing: false },
  Saturn:  { color: "#ffe082", glowColor: "#ffd54f", inclination: 2.49,  hasRing: true  },
  Uranus:  { color: "#80d4e0", glowColor: "#4dd0e1", inclination: 0.77,  hasRing: false },
  Neptune: { color: "#4060d8", glowColor: "#2979ff", inclination: 1.77,  hasRing: false },
};

const FALLBACK_CONFIG: PlanetConfig = {
  color: "#ffffff", glowColor: "#cccccc", inclination: 0.0, hasRing: false,
};

/* Base scale controls */
const BASE_RENDERING_DISTANCE = 45_000_000; // 45,000 km altitude baseline
const DISTANCE_SCALE_FACTOR = 16_000_000;

export function PlanetLayer() {
  const { viewer, viewerReady, layers, requestRender } = useGlobe();
  const { data: planets } = usePlanets(22.8067, 86.2029);

  useEffect(() => {
    if (!viewerReady || !viewer?.entities || !planets) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const labelColorProp = safeColorProp(Cesium, new Cesium.Color(0.9, 0.95, 1.0, 1.0));
    const outlineColorProp = safeColorProp(Cesium, new Cesium.Color(0.02, 0.04, 0.1, 1.0));
    const orbitMaterial = safeColorMaterial(Cesium, new Cesium.Color(1.0, 1.0, 1.0, 0.12));

    planets.forEach((planet) => {
      const cfg = PLANET_CONFIG[planet.name] ?? FALLBACK_CONFIG;
      const mainId  = `planet-${planet.name.toLowerCase()}`;
      const glowId  = `planet-${planet.name.toLowerCase()}-glow`;
      const ringId  = `planet-${planet.name.toLowerCase()}-ring`;
      const pathId  = `planet-${planet.name.toLowerCase()}-orbit-path`;

      // 1. Logarithmic Geocentric Distance
      const logDist = planet.distanceAu > 0
        ? BASE_RENDERING_DISTANCE + DISTANCE_SCALE_FACTOR * Math.log10(planet.distanceAu * 10 + 1)
        : 1_800_000; // Place Earth indicator hovering above the ground station

      // Position in Cartesian coordinates
      const position = Cesium.Cartesian3.fromDegrees(
        planet.longitude,
        planet.latitude,
        logDist
      );

      // 2. Logarithmic Radii System (makes planets visible but physically proportionate)
      let radius = 350_000;
      if (planet.name === "Sun") {
        radius = 2_200_000;
      } else {
        radius = 320_000 + 380_000 * Math.log10(planet.radiusKm / 1000 + 1);
      }

      const radii = new Cesium.Cartesian3(radius, radius, radius);
      const glowRadii = new Cesium.Cartesian3(radius * 1.25, radius * 1.25, radius * 1.25);

      const colorObj = safeColor(Cesium, cfg.color);
      const glowColorObj = safeColor(Cesium, cfg.glowColor);

      // 3. Main Planet Ellipsoid Entity
      let mainEntity = viewer.entities.getById(mainId);
      if (!mainEntity) {
        mainEntity = viewer.entities.add({
          id: mainId,
          name: planet.name,
          position,
          show: layers.planets,
          ellipsoid: {
            radii,
            material: new Cesium.ColorMaterialProperty(colorObj),
            outline: false,
          },
          label: {
            text: planet.name,
            font: "bold 13px 'Space Grotesk', system-ui, sans-serif",
            fillColor: labelColorProp,
            outlineColor: outlineColorProp,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, -(radius / 15_000 + 18)),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          description: buildDescription(planet, cfg),
        });
      } else {
        (mainEntity as any).position = position;
        mainEntity.show = layers.planets;
        if (mainEntity.ellipsoid) {
          mainEntity.ellipsoid.radii = new Cesium.ConstantProperty(radii);
        }
      }

      // 4. Atmospheric Glow Shell
      let glowEntity = viewer.entities.getById(glowId);
      if (!glowEntity) {
        glowEntity = viewer.entities.add({
          id: glowId,
          position,
          show: layers.planets,
          ellipsoid: {
            radii: glowRadii,
            material: new Cesium.ColorMaterialProperty(
              new Cesium.Color(glowColorObj.red, glowColorObj.green, glowColorObj.blue, 0.12)
            ),
            outline: false,
          },
        });
      } else {
        (glowEntity as any).position = position;
        glowEntity.show = layers.planets;
        if (glowEntity.ellipsoid) {
          glowEntity.ellipsoid.radii = new Cesium.ConstantProperty(glowRadii);
        }
      }

      // 5. Saturn Ring Ellipse Primitive
      if (cfg.hasRing) {
        let ringEntity = viewer.entities.getById(ringId);
        if (!ringEntity) {
          viewer.entities.add({
            id: ringId,
            position,
            show: layers.planets,
            ellipse: {
              semiMajorAxis: radius * 2.0,
              semiMinorAxis: radius * 1.25,
              material: new Cesium.ColorMaterialProperty(
                new Cesium.Color(colorObj.red, colorObj.green, colorObj.blue, 0.4)
              ),
              outline: false,
              rotation: Cesium.Math.toRadians(26),
              stRotation: Cesium.Math.toRadians(26),
            },
          });
        } else {
          (ringEntity as any).position = position;
          ringEntity.show = layers.planets;
          if (ringEntity.ellipse) {
            ringEntity.ellipse.semiMajorAxis = new Cesium.ConstantProperty(radius * 2.0);
            ringEntity.ellipse.semiMinorAxis = new Cesium.ConstantProperty(radius * 1.25);
          }
        }
      }

      // 6. Orbital Path Ring (Geocentric centered on Earth)
      let pathEntity = viewer.entities.getById(pathId);
      if (planet.name !== "Earth") {
        if (!pathEntity) {
          const orbitPoints: any[] = [];
          const numPoints = 120;
          const incRad = Cesium.Math.toRadians(cfg.inclination);
          
          for (let i = 0; i <= numPoints; i++) {
            const theta = (i / numPoints) * 2 * Math.PI;
            // standard circular orbit tilted by inclination
            orbitPoints.push(new Cesium.Cartesian3(
              logDist * Math.cos(theta),
              logDist * Math.sin(theta) * Math.cos(incRad),
              logDist * Math.sin(theta) * Math.sin(incRad)
            ));
          }

          viewer.entities.add({
            id: pathId,
            name: `${planet.name} Orbit Path`,
            polyline: {
              positions: orbitPoints,
              width: 1.5,
              material: orbitMaterial,
              clampToGround: false,
            },
            show: layers.planets,
          });
        } else {
          pathEntity.show = layers.planets;
        }
      }
    });

    requestRender();
  }, [viewer, viewerReady, planets, layers.planets, requestRender]);

  /* Cleanup on unmount */
  useEffect(() => {
    return () => {
      if (!viewer) return;
      if (!viewer.entities) return;
      try {
        viewer.entities.values
          .filter((e: any) => e.id?.startsWith("planet-"))
          .forEach((e: any) => viewer.entities.remove(e));
      } catch (error) {
        console.error(error);
      }
    };
  }, [viewer]);

  if (!viewerReady || !viewer || !viewer.entities) {
    return null;
  }

  return null;
}

/* ─── Description HTML ───────────────────────────────────────────────────── */

function buildDescription(planet: any, cfg: PlanetConfig): string {
  const distText = planet.name === "Earth"
    ? "Central Base Station"
    : planet.distanceAu
      ? `${(planet.distanceAu * 149_597_870).toLocaleString("en-US", { maximumFractionDigits: 0 })} km`
      : "—";

  return `
    <div style="
      padding:16px;
      background:#020617ef;
      color:#f8fafc;
      border-radius:12px;
      max-width:260px;
      font-family:'Space Grotesk', system-ui, sans-serif;
      border:1px solid ${cfg.color}40;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6), 0 0 16px ${cfg.color}15;
      backdrop-filter: blur(12px);
    ">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
        <div style="
          width:12px;height:12px;border-radius:50%;
          background:${cfg.color};
          box-shadow:0 0 12px ${cfg.color};
          flex-shrink:0;
        "></div>
        <b style="color:${cfg.color};font-size:15px;letter-spacing:0.05em;text-transform:uppercase;">${planet.name}</b>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:11px;font-family:'Inter', sans-serif;">
        <div>
          <div style="color:#94a3b8;font-size:9px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:2px;">Distance</div>
          <div style="color:#f1f5f9;font-weight:600;">${distText}</div>
        </div>
        <div>
          <div style="color:#94a3b8;font-size:9px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:2px;">Magnitude</div>
          <div style="color:#f1f5f9;font-weight:600;font-family:monospace;">${planet.magnitude ?? "—"}</div>
        </div>
        <div>
          <div style="color:#94a3b8;font-size:9px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:2px;">Declination</div>
          <div style="color:#f1f5f9;font-weight:600;font-family:monospace;">${planet.latitude?.toFixed(2) ?? "—"}°</div>
        </div>
        <div>
          <div style="color:#94a3b8;font-size:9px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:2px;">Right Ascension</div>
          <div style="color:#f1f5f9;font-weight:600;font-family:monospace;">${planet.longitude?.toFixed(2) ?? "—"}°</div>
        </div>
        <div style="grid-column: span 2;">
          <div style="color:#94a3b8;font-size:9px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:2px;">Physical Radius</div>
          <div style="color:#f1f5f9;font-weight:600;">${planet.radiusKm.toLocaleString()} km</div>
        </div>
      </div>
    </div>
  `;
}
