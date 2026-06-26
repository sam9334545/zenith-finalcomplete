"use client";

/**
 * features/globe/AsteroidLayer.tsx
 *
 * Renders Near-Earth Objects (NEOs) around Earth.
 * - Fetches asteroids from /api/asteroids endpoint
 * - Shows orbital path approximations (ellipses near Earth)
 * - Highlights Potentially Hazardous Asteroids in red
 * - Fallback to demo data if API unavailable
 */

import { useEffect } from "react";
import { useGlobe } from "./CesiumGlobe";
import { safeColorProp, safeColorMaterial } from "./safeColor";
import { useQuery } from "@tanstack/react-query";

interface NearEarthObject {
  id: string;
  name: string;
  closeApproachDate: string;
  missDistanceKm: number;
  missDistanceLd: number;
  velocityKms: number;
  estimatedDiameterMinM: number;
  estimatedDiameterMaxM: number;
  isPotentiallyHazardous: boolean;
  sizeComparison: string;
  hazardScore: number;
}

function useAsteroids() {
  return useQuery<NearEarthObject[], Error>({
    queryKey: ["asteroids"],
    queryFn: async () => {
      const res = await fetch("/api/asteroids");
      if (!res.ok) throw new Error("API failed");
      const data = await res.json();
      return data.asteroids || data;
    },
    staleTime: 3600000,
    retry: 1,
  });
}

// Render a simplified circular orbit path at a given distance from Earth
function buildOrbitPoints(Cesium: any, distanceKm: number, phase: number): any[] {
  const earthRadius = 6371;
  const totalRadius = (earthRadius + distanceKm) * 1000;
  const points: any[] = [];
  const N = 64;

  // Tilted orbit plane for visual variety
  const inclinationRad = ((phase * 37) % 60) * (Math.PI / 180);
  const phaseRad = (phase * 123) * (Math.PI / 180);

  for (let i = 0; i <= N; i++) {
    const theta = (i / N) * Math.PI * 2;
    const x = totalRadius * Math.cos(theta + phaseRad);
    const y = totalRadius * Math.sin(theta + phaseRad) * Math.cos(inclinationRad);
    const z = totalRadius * Math.sin(theta + phaseRad) * Math.sin(inclinationRad);
    points.push(new Cesium.Cartesian3(x, y, z));
  }
  return points;
}

export function AsteroidLayer() {
  const { viewer, status, layers, requestRender } = useGlobe();
  const { data: asteroids } = useAsteroids();

  useEffect(() => {
    if (!viewer || status !== "ready" || !asteroids) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    asteroids.forEach((neo, index) => {
      const isHazardous = neo.isPotentiallyHazardous;
      const entityId = `asteroid-${neo.id}`;
      const orbitId = `asteroid-orbit-${neo.id}`;

      if (viewer.entities.getById(entityId)) return;

      // Color scheme: red for hazardous, amber for medium, cyan for safe
      let colorR = 0, colorG = 1, colorB = 1;
      if (isHazardous) {
        colorR = 1; colorG = 0.2; colorB = 0.1;
      } else if (neo.hazardScore > 40) {
        colorR = 1; colorG = 0.7; colorB = 0;
      } else {
        colorR = 0.3; colorG = 0.9; colorB = 1;
      }

      // Position in a rough orbital sphere
      const distanceKm = Math.min(neo.missDistanceKm, 1_500_000);
      const earthRadius = 6371;
      const altitude = (earthRadius + distanceKm / 10) * 1000;
      const lng = (index * 67 + 30) % 360 - 180;
      const lat = ((index * 41 + 10) % 90) * (index % 2 === 0 ? 1 : -1);

      const position = Cesium.Cartesian3.fromDegrees(lng, lat, altitude);

      const pointColor = safeColorProp(Cesium, new Cesium.Color(colorR, colorG, colorB, 0.9));
      const labelColor = safeColorProp(Cesium, new Cesium.Color(colorR, colorG, colorB, 1));
      const outlineColor = safeColorProp(Cesium, new Cesium.Color(0, 0, 0, 1));

      viewer.entities.add({
        id: entityId,
        name: neo.name,
        position,
        point: {
          pixelSize: isHazardous ? 14 : 9,
          color: pointColor,
          outlineColor,
          outlineWidth: isHazardous ? 3 : 1,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: neo.name.replace(/[()]/g, "").trim(),
          font: `${isHazardous ? "bold " : ""}10px monospace`,
          fillColor: labelColor,
          outlineColor,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new Cesium.Cartesian2(0, -20),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        description: `
          <div style="padding:12px;background:#0a0d1e;color:#e8e9f0;border-radius:8px;max-width:250px;font-family:monospace">
            <b style="color:${isHazardous ? '#f87171' : '#fbbf24'}">${neo.name}</b><br/>
            <span style="color:#9091af">Close Approach: ${neo.closeApproachDate}</span><br/>
            <span style="color:#9091af">Miss Distance: ${(neo.missDistanceKm / 1000).toFixed(0)}k km (${neo.missDistanceLd.toFixed(2)} LD)</span><br/>
            <span style="color:#9091af">Velocity: ${neo.velocityKms.toFixed(1)} km/s</span><br/>
            <span style="color:#9091af">Size: ${neo.sizeComparison}</span><br/>
            <span style="color:#9091af">Hazard Score: ${neo.hazardScore}/100</span><br/>
            ${isHazardous ? '<span style="color:#f87171;font-weight:bold">⚠ POTENTIALLY HAZARDOUS</span>' : '<span style="color:#4ade80">✓ Not Hazardous</span>'}
          </div>
        `,
        show: true,
      });

      // Orbit path
      try {
        const orbitPoints = buildOrbitPoints(Cesium, distanceKm, index);
        const orbitAlpha = isHazardous ? 0.4 : 0.15;
        const mat = safeColorMaterial(Cesium, new Cesium.Color(colorR, colorG, colorB, orbitAlpha));
        if (mat && orbitPoints.length > 2) {
          viewer.entities.add({
            id: orbitId,
            polyline: {
              positions: orbitPoints,
              width: isHazardous ? 1.5 : 0.8,
              material: mat,
              clampToGround: false,
            },
            show: true,
          });
        }
      } catch (e) {
        console.warn("[AsteroidLayer] orbit render failed:", e);
      }
    });

    requestRender();
  }, [viewer, status, asteroids, requestRender]);

  // Visibility toggle based on layers state — reuse existing layers key
  useEffect(() => {
    if (!viewer || status !== "ready") return;
    viewer.entities.values.forEach((e: any) => {
      if (e.id?.startsWith("asteroid-")) {
        e.show = layers.satellites; // shown when satellites layer is on
      }
    });
  }, [viewer, status, layers.satellites]);

  useEffect(() => {
    return () => {
      if (!viewer) return;
      viewer.entities.values.slice()
        .filter((e: any) => e.id?.startsWith("asteroid-"))
        .forEach((e: any) => { try { viewer.entities.remove(e); } catch {} });
    };
  }, [viewer]);

  return null;
}
