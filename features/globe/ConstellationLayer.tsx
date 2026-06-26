"use client";

/**
 * features/globe/ConstellationLayer.tsx
 *
 * Renders constellations with:
 *  - Stars colour-temperature tinted by spectral class (O=blue → M=red)
 *  - Star size by magnitude
 *  - Performance-optimized star shimmer (twinkle) using Cesium.CallbackProperty
 *  - Constellation lines (purple, semi-transparent)
 *  - Dynamic mythical boundary envelope (ellipse ring at 29,400km altitude)
 *  - Interactive highlight system: turns from purple to glowing gold when any
 *    star or label in the constellation is selected/clicked.
 */

import { useEffect, useMemo } from "react";
import { useGlobe } from "./CesiumGlobe";
import { useConstellations } from "@/hooks/useConstellations";
import { safeColorProp, safeColorMaterial } from "./safeColor";
import { useSimulationClock } from "@/contexts/SimulationClockContext";

// ── Star spectral colour lookup ─────────────────────────────────────────────

function starColorFromName(name: string, mag: number): [number, number, number, number] {
  const n = name.toUpperCase();
  // Known hot blue stars
  if (n.includes("RIGEL") || n.includes("DENEB") || n.includes("SPICA") || n.includes("MINTAKA")) return [0.7, 0.8, 1.0, 1.0];
  // Known orange/red giant stars
  if (n.includes("BETELGEUSE") || n.includes("ANTARES") || n.includes("ALDEBARAN") || n.includes("ARCTURUS")) return [1.0, 0.45, 0.2, 1.0];
  // Yellow-ish sun-like
  if (n.includes("CAPELLA") || n.includes("POLLUX") || n.includes("ALPHECCA")) return [1.0, 0.9, 0.5, 1.0];
  // Blue-white: bright stars with low magnitude
  if (mag < 1.5) return [0.8, 0.9, 1.0, 1.0];
  // Medium white
  if (mag < 2.5) return [0.95, 0.95, 1.0, 0.95];
  // Dimmer: slightly warm
  if (mag < 3.5) return [0.9, 0.88, 0.82, 0.85];
  // Dimmest: cool orange-ish
  return [0.85, 0.8, 0.72, 0.7];
}

function makeStarIcon(r: number, g: number, b: number, size: number): string {
  const hex = (v: number) => Math.round(v * 255).toString(16).padStart(2, "0");
  const colorHex = `#${hex(r)}${hex(g)}${hex(b)}`;
  const s = Math.max(10, size * 3); // SVG canvas size
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
    <defs>
      <radialGradient id="sg" cx="40%" cy="40%" r="60%">
        <stop offset="0%" stop-color="white" stop-opacity="0.9"/>
        <stop offset="50%" stop-color="${colorHex}" stop-opacity="1"/>
        <stop offset="100%" stop-color="${colorHex}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.45}" fill="url(#sg)"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// Cache icons per size+colour combo to avoid rebuilding
const iconCache = new Map<string, string>();
function getCachedStarIcon(r: number, g: number, b: number, size: number): string {
  const key = `${r.toFixed(2)}-${g.toFixed(2)}-${b.toFixed(2)}-${size}`;
  if (!iconCache.has(key)) iconCache.set(key, makeStarIcon(r, g, b, size));
  return iconCache.get(key)!;
}

// Simple string hash helper for deterministic twinkle phase/freq
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

// ── Component ──────────────────────────────────────────────────────────────

export function ConstellationLayer() {
  const { viewer, status, layers, requestRender } = useGlobe();
  const { simulatedMs } = useSimulationClock();
  const { data: constellations } = useConstellations(undefined, undefined, simulatedMs);

  useEffect(() => {
    if (!viewer || status !== "ready" || !constellations) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const lineMaterial  = safeColorMaterial(Cesium, new Cesium.Color(0.655, 0.545, 0.98, 0.30));
    const consLabelColorProp   = safeColorProp(Cesium, new Cesium.Color(0.753, 0.518, 0.988, 0.85));
    const consLabelOutlineProp = safeColorProp(Cesium, new Cesium.Color(0.0,  0.0,  0.0,  1.0));

    // Temporary matrices for connection calculations
    const tempMatrix = new Cesium.Matrix3();
    const tempCartesian1 = new Cesium.Cartesian3();
    const tempCartesian2 = new Cesium.Cartesian3();

    constellations.forEach((c: any) => {
      const starCartesians: any[] = [];
      let sumRa = 0;
      let sumDec = 0;

      // ── Render Stars ───────────────────────────────────────────────────────
      c.stars.forEach((star: any, sIdx: number) => {
        const starEntityId = `constellation-star-${c.id}-${sIdx}`;
        
        // Convert RA/Dec to Inertial Cartesian3
        const radRa = star.ra * Math.PI / 180;
        const radDec = star.dec * Math.PI / 180;
        const cosDec = Math.cos(radDec);
        const starRadius = 30_000_000;
        const starInertialPos = new Cesium.Cartesian3(
          starRadius * cosDec * Math.cos(radRa),
          starRadius * cosDec * Math.sin(radRa),
          starRadius * Math.sin(radDec)
        );
        const position = new Cesium.ConstantPositionProperty(starInertialPos, Cesium.ReferenceFrame.INERTIAL);
        
        starCartesians.push(starInertialPos);
        sumRa += star.ra;
        sumDec += star.dec;

        // Star size by magnitude
        const pixelSize = Math.max(3, Math.min(11, 11 - star.mag * 2.2));
        const [r, g, b] = starColorFromName(star.name ?? "", star.mag);
        const icon = getCachedStarIcon(r, g, b, pixelSize);

        // Pre-compute shimmer parameters
        const starHash = hashCode(star.name ?? `${c.id}-star-${sIdx}`);
        const freq = 3.5 + (starHash % 6) * 0.9;
        const phase = (starHash % 11) * 0.6;
        const baseScale = pixelSize * 2.5;

        // Shimmer callback (continuous oscillation tied to Cesium time)
        const shimmerScale = new Cesium.CallbackProperty((timeVal: any) => {
          const t = timeVal.secondsOfDay;
          const factor = 1.0 + Math.sin(t * freq + phase) * 0.22;
          return baseScale * factor;
        }, false);

        let entity = viewer.entities.getById(starEntityId);
        if (!entity) {
          viewer.entities.add({
            id: starEntityId,
            name: star.name ?? `${c.name} Star`,
            position,
            billboard: {
              image: icon,
              width: shimmerScale as any,
              height: shimmerScale as any,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              verticalOrigin: Cesium.VerticalOrigin.CENTER,
              horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            },
            show: layers.constellations,
          });
        } else {
          (entity as any).position = position;
          (entity as any).show = layers.constellations;
        }
      });

      // Calculate Center of Mass
      const count = c.stars.length;
      if (count === 0) return;
      const avgRa = sumRa / count;
      const avgDec = sumDec / count;

      // Find max star distance to size the boundary ellipse
      let maxDistDeg = 0.5;
      c.stars.forEach((s: any) => {
        const dist = Math.sqrt(Math.pow(s.ra - avgRa, 2) + Math.pow(s.dec - avgDec, 2));
        if (dist > maxDistDeg) maxDistDeg = dist;
      });
      // Add padding buffer
      maxDistDeg *= 1.25;

      // ── Connective Lines ───────────────────────────────────────────────────
      c.connections.forEach((conn: any, lIdx: number) => {
        const lineEntityId = `constellation-line-${c.id}-${lIdx}`;
        const star1 = starCartesians[conn[0]];
        const star2 = starCartesians[conn[1]];
        if (!star1 || !star2) return;

        // Polyline positions must be in the Fixed frame, so we transform them dynamically
        const positionsProperty = new Cesium.CallbackProperty((time: any, result?: any) => {
          const matrix = Cesium.Transforms.computeIcrfToFixedMatrix(time, tempMatrix);
          if (!matrix) return [];
          const pos1 = Cesium.Matrix3.multiplyByVector(matrix, star1, tempCartesian1);
          const pos2 = Cesium.Matrix3.multiplyByVector(matrix, star2, tempCartesian2);
          return [Cesium.Cartesian3.clone(pos1), Cesium.Cartesian3.clone(pos2)];
        }, false);

        let entity = viewer.entities.getById(lineEntityId);
        if (!entity) {
          viewer.entities.add({
            id: lineEntityId,
            name: `${c.name} connecting line`,
            polyline: {
              positions: positionsProperty,
              width: 1.2,
              material: lineMaterial,
              clampToGround: false,
            },
            show: layers.constellations,
          });
        } else {
          if (entity.polyline) {
            entity.polyline.positions = positionsProperty;
          }
          (entity as any).show = layers.constellations;
        }
      });

      // ── Myth Boundary Overlay Envelope ──────────────────────────────────────
      const boundaryId = `constellation-boundary-${c.id}`;
      
      const radRa = avgRa * Math.PI / 180;
      const radDec = avgDec * Math.PI / 180;
      const cosDec = Math.cos(radDec);
      const boundaryRadius = 29_300_000;
      const boundaryInertialPos = new Cesium.Cartesian3(
        boundaryRadius * cosDec * Math.cos(radRa),
        boundaryRadius * cosDec * Math.sin(radRa),
        boundaryRadius * Math.sin(radDec)
      );
      const boundaryPos = new Cesium.ConstantPositionProperty(boundaryInertialPos, Cesium.ReferenceFrame.INERTIAL);

      // Radial boundaries conversion to meters at altitude
      const radMeters = maxDistDeg * 111300 * Math.cos(avgDec * Math.PI / 180);

      // Check if selected callback helper
      const isConstellationSelected = () => {
        const sel = viewer.selectedEntity;
        if (!sel || !sel.id) return false;
        return sel.id.includes(`-${c.id}`);
      };

      // Interactive color properties
      const boundaryFillProp = new Cesium.CallbackProperty(() => {
        const selected = isConstellationSelected();
        return selected
          ? new Cesium.Color(0.9, 0.72, 0.15, 0.16) // Glowing gold fill
          : new Cesium.Color(0.65, 0.52, 0.98, 0.04); // Faint purple fill
      }, false);

      const boundaryOutlineProp = new Cesium.CallbackProperty(() => {
        const selected = isConstellationSelected();
        return selected
          ? new Cesium.Color(0.9, 0.72, 0.15, 0.75) // Bright gold outline
          : new Cesium.Color(0.65, 0.52, 0.98, 0.28); // Standard purple outline
      }, false);

      let boundaryEntity = viewer.entities.getById(boundaryId);
      if (!boundaryEntity) {
        viewer.entities.add({
          id: boundaryId,
          name: `${c.name} Region`,
          position: boundaryPos,
          ellipse: {
            semiMajorAxis: radMeters,
            semiMinorAxis: radMeters,
            height: 29_300_000,
            material: new Cesium.ColorMaterialProperty(boundaryFillProp),
            outline: true,
            outlineColor: boundaryOutlineProp,
            outlineWidth: 1.5,
          },
          show: layers.constellations,
        });
      } else {
        (boundaryEntity as any).position = boundaryPos;
        (boundaryEntity as any).show = layers.constellations;
      }

      // ── Constellation Label ────────────────────────────────────────────────
      const labelEntityId = `constellation-label-${c.id}`;
      const labelRadius = 29_500_000;
      const labelInertialPos = new Cesium.Cartesian3(
        labelRadius * cosDec * Math.cos(radRa),
        labelRadius * cosDec * Math.sin(radRa),
        labelRadius * Math.sin(radDec)
      );
      const labelPosition = new Cesium.ConstantPositionProperty(labelInertialPos, Cesium.ReferenceFrame.INERTIAL);

      let labelEntity = viewer.entities.getById(labelEntityId);
      if (!labelEntity) {
        viewer.entities.add({
          id: labelEntityId,
          name: c.name,
          position: labelPosition,
          label: {
            text: c.name.toUpperCase(),
            font: "600 11px 'Inter', sans-serif",
            fillColor: consLabelColorProp,
            outlineColor: consLabelOutlineProp,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            showBackground: true,
            backgroundColor: new Cesium.ConstantProperty(new Cesium.Color(0.04, 0.02, 0.10, 0.65)),
            backgroundPadding: new Cesium.Cartesian2(5, 3),
            pixelOffset: new Cesium.Cartesian2(0, 0),
          },
          description: JSON.stringify({
            name: c.name,
            abbreviation: c.abbreviation,
            brightestStar: c.brightestStar,
            bestMonth: c.bestMonth,
            description: c.description,
          }),
          show: layers.constellations,
        });
      } else {
        (labelEntity as any).position = labelPosition;
        (labelEntity as any).show = layers.constellations;
      }
    });

    requestRender();
  }, [viewer, status, constellations, layers.constellations, requestRender]);

  // Toggle layer visibility
  useEffect(() => {
    if (!viewer || status !== "ready") return;
    viewer.entities.values.forEach((e: any) => {
      if (e.id?.startsWith("constellation-")) e.show = layers.constellations;
    });
  }, [viewer, status, layers.constellations]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (!viewer) return;
      viewer.entities.values
        .slice()
        .filter((e: any) => e.id?.startsWith("constellation-"))
        .forEach((e: any) => viewer.entities.remove(e));
    };
  }, [viewer]);

  return null;
}
