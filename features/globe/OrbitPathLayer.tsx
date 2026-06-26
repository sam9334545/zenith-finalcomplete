"use client";

/**
 * features/globe/OrbitPathLayer.tsx
 *
 * Phase 4 upgrade: Renders satellite orbit ground tracks as smooth, color-coded
 * polylines that correctly rotate in the Earth-fixed (ITRF) frame by using
 * CallbackProperty to transform inertial positions every frame.
 *
 *  - 180-point paths for silky-smooth arcs
 *  - Color-coded by satellite category
 *  - Respects `layers.orbitPaths` toggle
 */

import { useEffect, useRef } from "react";
import { useGlobe } from "./CesiumGlobe";
import { useSatellites } from "@/hooks/useSatellites";
import { safeColorMaterial } from "./safeColor";

// Category orbit colors (match SatelliteLayer.tsx CAT palette)
const ORBIT_COLORS: Record<string, [number, number, number, number]> = {
  COMMS:   [0.98, 0.75, 0.14, 0.22],
  NAV:     [0.29, 0.86, 0.50, 0.22],
  WEATHER: [0.22, 0.74, 0.98, 0.22],
  SCIENCE: [0.65, 0.55, 0.98, 0.22],
  EO:      [0.98, 0.57, 0.09, 0.22],
  ISS:     [0.13, 0.83, 0.93, 0.28],
  OTHER:   [0.58, 0.64, 0.72, 0.18],
};

function classifyOrbit(name: string): keyof typeof ORBIT_COLORS {
  const n = name.toUpperCase();
  if (n.includes("ISS") || n.includes("ZARYA") || n.includes("TIANGONG")) return "ISS";
  if (n.includes("GPS") || n.includes("NAVSTAR") || n.includes("GLONASS") || n.includes("GALILEO") || n.includes("BEIDOU")) return "NAV";
  if (n.includes("STARLINK") || n.includes("IRIDIUM") || n.includes("INTELSAT") || n.includes("VIASAT") || n.includes("SES-") || n.includes("TELESAT")) return "COMMS";
  if (n.includes("NOAA") || n.includes("METEO") || n.includes("GOES") || n.includes("WEATHER") || n.includes("FENGYUN")) return "WEATHER";
  if (n.includes("LANDSAT") || n.includes("SENTINEL") || n.includes("WORLDVIEW") || n.includes("SPOT-")) return "EO";
  if (n.includes("HUBBLE") || n.includes("CHANDRA") || n.includes("XMM") || n.includes("SWIFT") || n.includes("FERMI")) return "SCIENCE";
  return "OTHER";
}

/**
 * Builds a full orbit in the Inertial (ICRF) frame for a satellite.
 * Returns an array of Cartesian3 points around the complete orbit.
 */
function buildInertialOrbit(Cesium: any, sat: any, numPoints = 180): any[] {
  const seed      = parseInt(sat.id, 10) || 0;
  const radius    = 6_371_000 + sat.alt; // metres from Earth centre
  const incDeg    = sat.tle2 ? parseFloat(sat.tle2.substring(8, 16)) : (seed % 90);
  const incRad    = (incDeg * Math.PI) / 180;
  const raan      = (seed % 360) * (Math.PI / 180); // right ascension of ascending node
  const points: any[] = [];

  for (let i = 0; i <= numPoints; i++) {
    const u = (i / numPoints) * 2 * Math.PI; // true anomaly

    // Perifocal coordinates (circular orbit, e=0)
    const xPerifocal = radius * Math.cos(u);
    const yPerifocal = radius * Math.sin(u);

    // Rotate to equatorial inertial frame using RAAN and inclination
    // (argument of perigee = 0 for simplicity)
    const cosR = Math.cos(raan), sinR = Math.sin(raan);
    const cosI = Math.cos(incRad), sinI = Math.sin(incRad);

    const x = cosR * xPerifocal - sinR * cosI * yPerifocal;
    const y = sinR * xPerifocal + cosR * cosI * yPerifocal;
    const z = sinI * yPerifocal;

    points.push(new Cesium.Cartesian3(x, y, z));
  }
  return points;
}

export function OrbitPathLayer() {
  const { viewer, status, layers, requestRender } = useGlobe();
  const { data } = useSatellites(22.8067, 86.2029);
  const tempMatrix3Ref = useRef<any>(null);

  useEffect(() => {
    if (!viewer || status !== "ready" || !data) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    if (!tempMatrix3Ref.current) {
      tempMatrix3Ref.current = new Cesium.Matrix3();
    }
    const tempMatrix3 = tempMatrix3Ref.current;

    const satellites = data.satellites || [];
    const activeOrbitIds = new Set<string>();

    satellites.forEach((sat: any) => {
      const orbitId = `orbit-${sat.id}`;
      activeOrbitIds.add(orbitId);

      if (layers.orbitPaths) {
        const cat = classifyOrbit(sat.name);
        const [r, g, b, a] = (ORBIT_COLORS[cat] ?? ORBIT_COLORS.OTHER) as [number, number, number, number];

        // Build the orbit once in the inertial frame
        const inertialPoints = buildInertialOrbit(Cesium, sat, 180);

        // Transform to Earth-fixed frame on every Cesium clock tick
        const orbitPositions = new Cesium.CallbackProperty((time: any) => {
          const matrix = Cesium.Transforms.computeIcrfToFixedMatrix(time, tempMatrix3);
          if (!matrix) {
            // Fallback: return raw inertial points (close enough for static scenes)
            return inertialPoints;
          }
          return inertialPoints.map((pt: any) =>
            Cesium.Matrix3.multiplyByVector(matrix, pt, new Cesium.Cartesian3())
          );
        }, false);

        const orbitMaterial = safeColorMaterial(Cesium, new Cesium.Color(r, g, b, a));

        let entity = viewer.entities.getById(orbitId);
        if (!entity) {
          viewer.entities.add({
            id: orbitId,
            name: `${sat.name} Orbit`,
            polyline: {
              positions: orbitPositions,
              width: sat.name.toUpperCase().includes("ISS") ? 2.5 : 1.2,
              material: orbitMaterial,
              clampToGround: false,
            },
            show: true,
          });
        } else {
          if (entity.polyline) {
            entity.polyline.positions = orbitPositions;
          }
          entity.show = true;
        }
      } else {
        const entity = viewer.entities.getById(orbitId);
        if (entity) entity.show = false;
      }
    });

    // Remove stale orbit paths
    viewer.entities.values.slice().forEach((entity: any) => {
      if (entity.id?.startsWith("orbit-") && !activeOrbitIds.has(entity.id)) {
        viewer.entities.remove(entity);
      }
    });

    requestRender();
  }, [viewer, status, data, layers.orbitPaths, requestRender]);

  useEffect(() => {
    return () => {
      if (!viewer) return;
      viewer.entities.values
        .slice()
        .filter((entity: any) => entity.id?.startsWith("orbit-"))
        .forEach((entity: any) => viewer.entities.remove(entity));
    };
  }, [viewer]);

  return null;
}
