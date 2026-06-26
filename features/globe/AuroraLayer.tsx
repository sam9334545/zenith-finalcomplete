"use client";

/**
 * features/globe/AuroraLayer.tsx
 *
 * Renders an auroral oval around Earth's poles based on Kp index.
 * - Higher Kp = wider auroral oval (extends to lower latitudes)
 * - Animated green/purple glow using polyline rings
 * - Fetches space weather from /api/space-weather endpoint
 */

import { useEffect } from "react";
import { useGlobe } from "./CesiumGlobe";
import { safeColorMaterial } from "./safeColor";
import { useQuery } from "@tanstack/react-query";

function useSpaceWeather() {
  return useQuery<any, Error>({
    queryKey: ["space-weather-kp"],
    queryFn: async () => {
      const res = await fetch("/api/space-weather");
      if (!res.ok) throw new Error("API failed");
      return res.json();
    },
    staleTime: 300000,
    retry: 1,
  });
}

// Build aurora oval ring at a given latitude
function buildAuroraRing(Cesium: any, latitude: number, altitudeKm: number, segments = 120): any[] {
  const points: any[] = [];
  for (let i = 0; i <= segments; i++) {
    const lng = (i / segments) * 360 - 180;
    points.push(Cesium.Cartesian3.fromDegrees(lng, latitude, altitudeKm * 1000));
  }
  return points;
}

export function AuroraLayer() {
  const { viewer, status, requestRender } = useGlobe();
  const { data: weather } = useSpaceWeather();

  useEffect(() => {
    if (!viewer || status !== "ready") return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    // Default Kp = 2.5 if no data yet
    const kp = weather?.kp ?? 2.5;
    
    // Aurora boundary latitude: Kp 0 → 67°, Kp 9 → 45°
    const boundaryLat = 67 - kp * 2.4;
    const altitudeKm = 110; // km — ionospheric aurora height

    // Remove old aurora entities
    viewer.entities.values.slice()
      .filter((e: any) => e.id?.startsWith("aurora-"))
      .forEach((e: any) => { try { viewer.entities.remove(e); } catch {} });

    // Aurora glow layers — multiple rings for depth effect
    const layers = [
      { lat: boundaryLat,       alpha: 0.5,  color: [0.1, 1.0, 0.4], width: 3 },  // Core green
      { lat: boundaryLat + 3,  alpha: 0.25, color: [0.3, 0.6, 0.9], width: 2 },  // Blue outer
      { lat: boundaryLat + 6,  alpha: 0.12, color: [0.8, 0.2, 1.0], width: 1.5 }, // Purple far
      // Southern hemisphere mirror
      { lat: -boundaryLat,      alpha: 0.5,  color: [0.1, 1.0, 0.4], width: 3 },
      { lat: -(boundaryLat + 3),alpha: 0.25, color: [0.3, 0.6, 0.9], width: 2 },
      { lat: -(boundaryLat + 6),alpha: 0.12, color: [0.8, 0.2, 1.0], width: 1.5 },
    ];

    layers.forEach((layer, idx) => {
      const [r, g, b] = layer.color;
      // Clamp latitude to poles
      const clampedLat = Math.max(-89, Math.min(89, layer.lat));
      const positions = buildAuroraRing(Cesium, clampedLat, altitudeKm);
      if (positions.length < 3) return;

      const mat = safeColorMaterial(Cesium, new Cesium.Color(r, g, b, layer.alpha));
      if (!mat) return;

      viewer.entities.add({
        id: `aurora-ring-${idx}`,
        polyline: {
          positions,
          width: layer.width,
          material: mat,
          clampToGround: false,
        },
        show: true,
      });
    });

    // Add fill polygon for the innermost polar glow (cap)
    try {
      const capPoints: any[] = [];
      const capLat = Math.max(10, boundaryLat - 5);
      for (let i = 0; i < 60; i++) {
        const lng = (i / 60) * 360 - 180;
        capPoints.push(lng, capLat);
      }
      const capMat = safeColorMaterial(Cesium, new Cesium.Color(0.05, 0.8, 0.3, 0.08));
      if (capMat) {
        viewer.entities.add({
          id: "aurora-cap-north",
          polygon: {
            hierarchy: new Cesium.PolygonHierarchy(
              Cesium.Cartesian3.fromDegreesArray(capPoints)
            ),
            material: capMat,
            height: altitudeKm * 1000,
            perPositionHeight: false,
          },
          show: true,
        });
        // South pole cap (mirrored)
        const sCapPoints = capPoints.map((v, i) => i % 2 === 1 ? -v : v);
        const sCapMat = safeColorMaterial(Cesium, new Cesium.Color(0.05, 0.8, 0.3, 0.08));
        if (sCapMat) {
          viewer.entities.add({
            id: "aurora-cap-south",
            polygon: {
              hierarchy: new Cesium.PolygonHierarchy(
                Cesium.Cartesian3.fromDegreesArray(sCapPoints)
              ),
              material: sCapMat,
              height: altitudeKm * 1000,
              perPositionHeight: false,
            },
            show: true,
          });
        }
      }
    } catch (e) {
      console.warn("[AuroraLayer] cap polygon error:", e);
    }

    requestRender();
  }, [viewer, status, weather, requestRender]);

  useEffect(() => {
    return () => {
      if (!viewer) return;
      viewer.entities.values.slice()
        .filter((e: any) => e.id?.startsWith("aurora-"))
        .forEach((e: any) => { try { viewer.entities.remove(e); } catch {} });
    };
  }, [viewer]);

  return null;
}
