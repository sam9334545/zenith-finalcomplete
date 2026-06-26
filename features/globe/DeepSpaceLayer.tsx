"use client";

/**
 * features/globe/DeepSpaceLayer.tsx
 *
 * Visualises deep-space mission positions relative to Earth:
 *  - Continuous 3D propagation of interstellar and planetary probes in the Inertial frame (ICRF)
 *    transformed in real-time to the Earth's Fixed frame.
 *  - Custom, highly detailed SVG billboards for Voyager 1, Voyager 2, New Horizons, JUICE, Parker, JWST, etc.
 *  - Glowing polyline trails (using PolylineGlowMaterialProperty) extending from Earth to the probe's altitude.
 *  - Distance-based label decluttering and LOD using NearFarScalar and DistanceDisplayCondition.
 */

import { useEffect, useMemo, useRef } from "react";
import { useGlobe } from "./CesiumGlobe";
import { safeColorProp, safeColorMaterial } from "./safeColor";
import { useQuery } from "@tanstack/react-query";
import { useSimulationClock } from "@/contexts/SimulationClockContext";

interface DeepSpaceMission {
  id: string;
  name: string;
  agency: string;
  target: string;
  status: string;
  distanceEarthKm: number;
  distanceEarthAu: number;
  lightDelaySeconds: number;
  phase: string;
  recentDiscovery: string;
  trajectory: { x: number; y: number; z: number };
}

function useDeepSpace(simulatedMs?: number) {
  const quantizedT = simulatedMs
    ? Math.floor(simulatedMs / 600000) * 600000 // 10 minutes quantization
    : undefined;

  return useQuery<DeepSpaceMission[], Error>({
    queryKey: ["deep-space", quantizedT],
    queryFn: async () => {
      const tParam = quantizedT ? `?t=${quantizedT}` : "";
      const res = await fetch(`/api/deep-space${tParam}`);
      if (!res.ok) throw new Error("API failed");
      const data = await res.json();
      return data.missions || data;
    },
    staleTime: 30000,
    retry: 1,
  });
}

// Custom SVG Icons for each Deep Space Mission
const DEEP_SPACE_SVGS: Record<string, string> = {
  voyager1: `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <!-- Parabolic high-gain antenna dish -->
      <path d="M12,28 Q32,12 52,28 Z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="0.8" opacity="0.95"/>
      <ellipse cx="32" cy="24" rx="20" ry="5" fill="#94a3b8" opacity="0.5"/>
      <!-- Feed horn & subreflector -->
      <line x1="32" y1="20" x2="32" y2="8" stroke="#cbd5e1" stroke-width="1.5"/>
      <circle cx="32" cy="8" r="2.5" fill="#facc15" filter="url(#glow)"/>
      <!-- Golden central electronics bus -->
      <rect x="25" y="27" width="14" height="10" fill="#fbbf24" stroke="#ffffff" stroke-width="0.5"/>
      <!-- Magnetometer boom (long arm) -->
      <line x1="39" y1="32" x2="60" y2="48" stroke="#cbd5e1" stroke-width="0.8"/>
      <rect x="58" y="46" width="3" height="3" fill="#cbd5e1"/>
      <!-- RTG (radioisotope thermoelectric generator) boom -->
      <line x1="25" y1="32" x2="6" y2="44" stroke="#475569" stroke-width="1.5"/>
      <rect x="4" y="42" width="5" height="4" rx="0.5" fill="#ef4444"/>
    </svg>
  `)}`,
  voyager2: `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <path d="M12,28 Q32,12 52,28 Z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="0.8" opacity="0.95"/>
      <ellipse cx="32" cy="24" rx="20" ry="5" fill="#94a3b8" opacity="0.5"/>
      <line x1="32" y1="20" x2="32" y2="8" stroke="#cbd5e1" stroke-width="1.5"/>
      <circle cx="32" cy="8" r="2.5" fill="#38bdf8" filter="url(#glow)"/>
      <rect x="25" y="27" width="14" height="10" fill="#22d3ee" stroke="#ffffff" stroke-width="0.5"/>
      <line x1="39" y1="32" x2="60" y2="48" stroke="#cbd5e1" stroke-width="0.8"/>
      <rect x="58" y="46" width="3" height="3" fill="#cbd5e1"/>
      <line x1="25" y1="32" x2="6" y2="44" stroke="#475569" stroke-width="1.5"/>
      <rect x="4" y="42" width="5" height="4" rx="0.5" fill="#ef4444"/>
    </svg>
  `)}`,
  newhorizons: `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <defs>
        <filter id="glow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <!-- High-gain antenna dish (top) -->
      <path d="M18,18 Q32,4 46,18 Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.8"/>
      <line x1="32" y1="11" x2="32" y2="2" stroke="#64748b" stroke-width="1"/>
      <circle cx="32" cy="2" r="1.5" fill="#ffffff"/>
      <!-- Triangular golden spacecraft body -->
      <polygon points="32,18 12,42 52,42" fill="#f59e0b" stroke="#ffffff" stroke-width="0.5" filter="url(#glow)"/>
      <!-- RTG cylinder (black and red rods extending from side) -->
      <rect x="18" y="42" width="6" height="12" rx="1" fill="#334155" stroke="#ef4444" stroke-width="0.5" transform="rotate(45, 18, 42)"/>
      <circle cx="32" cy="32" r="2" fill="#ffffff"/>
    </svg>
  `)}`,
  juice: `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <!-- Dual massive cross solar arrays -->
      <!-- Left 5-panel array -->
      <rect x="2" y="26" width="20" height="12" rx="1" fill="#1e3a8a" stroke="#cbd5e1" stroke-width="0.5" opacity="0.95"/>
      <line x1="2" y1="32" x2="22" y2="32" stroke="#3b82f6" stroke-width="0.5"/>
      <line x1="8" y1="26" x2="8" y2="38" stroke="#3b82f6" stroke-width="0.5"/>
      <line x1="14" y1="26" x2="14" y2="38" stroke="#3b82f6" stroke-width="0.5"/>
      <!-- Right 5-panel array -->
      <rect x="42" y="26" width="20" height="12" rx="1" fill="#1e3a8a" stroke="#cbd5e1" stroke-width="0.5" opacity="0.95"/>
      <line x1="42" y1="32" x2="62" y2="32" stroke="#3b82f6" stroke-width="0.5"/>
      <line x1="48" y1="26" x2="48" y2="38" stroke="#3b82f6" stroke-width="0.5"/>
      <line x1="54" y1="26" x2="54" y2="38" stroke="#3b82f6" stroke-width="0.5"/>
      <!-- Connect booms -->
      <line x1="22" y1="32" x2="42" y2="32" stroke="#cbd5e1" stroke-width="2"/>
      <!-- Boxy spacecraft body -->
      <rect x="26" y="22" width="12" height="20" rx="1.5" fill="#a78bfa" stroke="#ffffff" stroke-width="0.5"/>
      <!-- High gain dish on top -->
      <path d="M28,22 Q32,16 36,22 Z" fill="#64748b" stroke="#cbd5e1" stroke-width="0.5"/>
      <circle cx="32" cy="30" r="1.5" fill="#ffffff"/>
    </svg>
  `)}`,
  parker: `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <!-- Hexagonal white carbon-composite heat shield (TPS) -->
      <polygon points="16,14 48,14 56,26 8,26" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.8"/>
      <!-- Red glow behind shield to represent solar corona heat -->
      <ellipse cx="32" cy="14" rx="20" ry="4" fill="#f97316" filter="url(#glow)" opacity="0.6"/>
      <!-- Spacecraft golden truss body -->
      <rect x="24" y="26" width="16" height="18" fill="#eab308" stroke="#ffffff" stroke-width="0.5"/>
      <!-- Angled solar panels (tucked behind shield) -->
      <line x1="24" y1="35" x2="10" y2="42" stroke="#1d4ed8" stroke-width="3"/>
      <line x1="40" y1="35" x2="54" y2="42" stroke="#1d4ed8" stroke-width="3"/>
    </svg>
  `)}`,
  jwst: `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <!-- Silver multi-layered sunshield (kite-shaped base) -->
      <polygon points="32,4 58,32 32,54 6,32" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.5" opacity="0.85"/>
      <polygon points="32,8 54,32 32,50 10,32" fill="#94a3b8" stroke="#64748b" stroke-width="0.4" opacity="0.6"/>
      <!-- Hexagonal golden primary mirror assembly -->
      <polygon points="32,16 44,23 44,37 32,44 20,37 20,23" fill="#fbbf24" stroke="#d97706" stroke-width="0.8"/>
      <!-- Primary mirror segment lines (crosses) -->
      <line x1="32" y1="16" x2="32" y2="44" stroke="#b45309" stroke-width="0.5" opacity="0.3"/>
      <line x1="20" y1="23" x2="44" y2="37" stroke="#b45309" stroke-width="0.5" opacity="0.3"/>
      <line x1="20" y1="37" x2="44" y2="23" stroke="#b45309" stroke-width="0.5" opacity="0.3"/>
      <!-- Secondary mirror support struts (tripod) -->
      <line x1="32" y1="30" x2="26" y2="18" stroke="#1e293b" stroke-width="0.8"/>
      <line x1="32" y1="30" x2="38" y2="18" stroke="#1e293b" stroke-width="0.8"/>
      <line x1="32" y1="30" x2="32" y2="40" stroke="#1e293b" stroke-width="0.8"/>
      <circle cx="32" cy="30" r="1.5" fill="#fbbf24"/>
    </svg>
  `)}`,
  // Fallback spacecraft icon
  default: `data:image/svg+xml,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="8" fill="#818cf8" stroke="#ffffff" stroke-width="0.8"/>
      <line x1="24" y1="32" x2="8" y2="32" stroke="#818cf8" stroke-width="2"/>
      <line x1="40" y1="32" x2="56" y2="32" stroke="#818cf8" stroke-width="2"/>
      <rect x="8" y="26" width="6" height="12" fill="#1e3b8a"/>
      <rect x="50" y="26" width="6" height="12" fill="#1e3b8a"/>
    </svg>
  `)}`
};

// Static mission colour palette
const MISSION_COLORS: Record<string, [number, number, number]> = {
  voyager1:     [0.24, 0.72, 1.00], // sky blue
  voyager2:     [0.40, 0.85, 0.78], // teal
  newhorizons:  [0.96, 0.62, 0.04], // gold
  juice:        [0.65, 0.55, 0.98], // purple/lavender
  jwst:         [1.00, 0.75, 0.20], // gold
  artemis2:     [0.99, 0.42, 0.42], // coral
  aditya:       [1.00, 0.60, 0.05], // orange
  chandrayaan3: [0.55, 0.85, 0.35], // lime
  parker:       [1.00, 0.28, 0.28], // red
};

// Client-side analytical propagator to ensure 60 FPS smooth updates as clock ticks
function getDeepSpaceInertialPosition(now: number, id: string, trajectory: { x: number; y: number; z: number }, distanceEarthAu: number) {
  const kmPerAu = 149597870.7;
  const msSinceJan2026 = now - new Date("2026-01-01T00:00:00Z").getTime();
  const secondsElapsed = msSinceJan2026 / 1000;

  let computedAu = distanceEarthAu;

  // Propagated distances matching server math
  if (id === "voyager1") {
    computedAu = 162.7 + (secondsElapsed * 17) / kmPerAu;
  } else if (id === "voyager2") {
    computedAu = 135.2 + (secondsElapsed * 15.4) / kmPerAu;
  } else if (id === "newhorizons") {
    computedAu = 57.8 + (secondsElapsed * 13.8) / kmPerAu;
  } else if (id === "juice") {
    computedAu = 5.2 + (secondsElapsed * 2.5) / kmPerAu;
  } else if (id === "artemis2") {
    const artemisPeriod = 86400000 * 10;
    const artemisT = (now % artemisPeriod) / artemisPeriod;
    const artemisDistKm = 384400 + 50000 * Math.sin(artemisT * 2 * Math.PI);
    computedAu = artemisDistKm / kmPerAu;
  } else if (id === "aditya") {
    const adityaDistKm = 1500000 + 20000 * Math.sin(now / 5000000);
    computedAu = adityaDistKm / kmPerAu;
  } else if (id === "chandrayaan3") {
    const ch3Period = 86400000 * 27.3;
    const ch3T = (now % ch3Period) / ch3Period;
    const ch3DistKm = 384400 + 21000 * Math.sin(ch3T * 2 * Math.PI);
    computedAu = ch3DistKm / kmPerAu;
  } else if (id === "parker") {
    const parkerPeriod = 86400000 * 88;
    const parkerT = (now % parkerPeriod) / parkerPeriod;
    const parkerSunAu = 0.388 + 0.342 * Math.cos(parkerT * 2 * Math.PI);
    computedAu = Math.sqrt(1.0 + parkerSunAu * parkerSunAu - 2 * parkerSunAu * Math.cos(parkerT * 2 * Math.PI));
  }

  // Convert heliocentric AU trajectory to pointing direction
  const len = Math.sqrt(trajectory.x * trajectory.x + trajectory.y * trajectory.y + trajectory.z * trajectory.z);
  if (len === 0) return { lat: 0, lng: 0, alt: 0 };
  const nx = trajectory.x / len, ny = trajectory.y / len, nz = trajectory.z / len;
  const lat = Math.asin(Math.max(-1, Math.min(1, nz))) * (180 / Math.PI);
  const lng = Math.atan2(ny, nx) * (180 / Math.PI);

  // Max visual reach: 50 million km equivalent altitude
  const maxAlt = 50_000_000;
  const visualAlt = Math.min(computedAu * 3_000_000, maxAlt);

  return { lat, lng, alt: visualAlt };
}

export function DeepSpaceLayer() {
  const { viewer, status, layers, requestRender } = useGlobe();
  const { simulatedMs } = useSimulationClock();
  const { data: missions } = useDeepSpace(simulatedMs);

  useEffect(() => {
    if (!viewer || status !== "ready" || !missions) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    // Temporary matrix for ICRF to Fixed transformations
    const tempMatrix3 = new Cesium.Matrix3();

    missions.forEach((mission) => {
      const mId = `ds-${mission.id}`;
      const [r, g, b] = MISSION_COLORS[mission.id] ?? [0.7, 0.7, 1];
      const icon = DEEP_SPACE_SVGS[mission.id] ?? DEEP_SPACE_SVGS.default;

      // Position CallbackProperty (propagates continuously in the Inertial frame, transformed to Fixed)
      const position = new Cesium.CallbackProperty((time: any, result?: any) => {
        const jsDate = Cesium.JulianDate.toDate(time);
        const now = jsDate.getTime();
        const coord = getDeepSpaceInertialPosition(now, mission.id, mission.trajectory, mission.distanceEarthAu);
        
        const inertialPos = Cesium.Cartesian3.fromDegrees(coord.lng, coord.lat, coord.alt);
        const matrix = Cesium.Transforms.computeIcrfToFixedMatrix(time, tempMatrix3);
        if (matrix) {
          return Cesium.Matrix3.multiplyByVector(matrix, inertialPos, result || new Cesium.Cartesian3());
        }
        return Cesium.Cartesian3.clone(inertialPos, result);
      }, false);

      const outlineColor = safeColorProp(Cesium, new Cesium.Color(0, 0, 0, 1));
      const labelColor = safeColorProp(Cesium, new Cesium.Color(r, g, b, 1.0));
      const billboardColor = safeColorProp(Cesium, new Cesium.Color(1, 1, 1, 0.95));

      const lightDelay = mission.lightDelaySeconds < 60
        ? `${mission.lightDelaySeconds.toFixed(0)}s`
        : mission.lightDelaySeconds < 3600
          ? `${(mission.lightDelaySeconds / 60).toFixed(1)} min`
          : `${(mission.lightDelaySeconds / 3600).toFixed(1)} hr`;

      let entity = viewer.entities.getById(mId);
      if (!entity) {
        viewer.entities.add({
          id: mId,
          name: mission.name,
          position,
          billboard: {
            image: icon,
            width: 38,
            height: 38,
            color: billboardColor,
            // Fade out when very close to Earth to prevent cluttering local LEO view
            translucencyByDistance: new Cesium.NearFarScalar(1e6, 0.0, 4e6, 0.95),
            scaleByDistance: new Cesium.NearFarScalar(4e6, 1.1, 1e8, 0.5),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            verticalOrigin: Cesium.VerticalOrigin.CENTER,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          },
          label: {
            text: mission.name.toUpperCase(),
            font: "bold 9px monospace",
            fillColor: labelColor,
            outlineColor,
            outlineWidth: 2,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, -26),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // Virtualize labels: fade them out completely when camera is too close,
            // and scale them down when the camera is extremely far in deep space
            translucencyByDistance: new Cesium.NearFarScalar(1.5e6, 0.0, 5e6, 0.9),
            scaleByDistance: new Cesium.NearFarScalar(5e6, 1.0, 1e8, 0.65),
          },
          description: `
            <div style="padding:12px;background:#080c1a;color:#e8e9f0;border-radius:8px;max-width:260px;font-family:monospace">
              <b style="color:rgb(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)})">${mission.name}</b><br/>
              <span style="color:#9091af">Agency: ${mission.agency}</span><br/>
              <span style="color:#9091af">Status: <span style="color:#4ade80">${mission.status}</span></span><br/>
              <span style="color:#9091af">Distance: ${mission.distanceEarthAu.toFixed(4)} AU</span><br/>
              <span style="color:#9091af">Light Delay: ${lightDelay}</span><br/>
              <span style="color:#9091af">Phase: ${mission.phase}</span><br/>
              <span style="color:#9091af;font-size:10px">${mission.recentDiscovery}</span>
            </div>
          `,
          show: true,
        });
      } else {
        (entity as any).position = position;
      }
      (viewer.entities.getById(mId) as any).show = layers.planets ?? true;

      // Glowing Polyline Trail (from Earth surface to the spacecraft's current position)
      const trailId = `ds-trail-${mission.id}`;
      const trailPositionsProperty = new Cesium.CallbackProperty((time: any, result?: any) => {
        const jsDate = Cesium.JulianDate.toDate(time);
        const now = jsDate.getTime();
        const coord = getDeepSpaceInertialPosition(now, mission.id, mission.trajectory, mission.distanceEarthAu);
        
        // Start of trail is on the Earth surface pointing towards the probe, end is at the probe
        const startPos = Cesium.Cartesian3.fromDegrees(coord.lng, coord.lat, 6378137);
        const endPos = Cesium.Cartesian3.fromDegrees(coord.lng, coord.lat, coord.alt);

        const matrix = Cesium.Transforms.computeIcrfToFixedMatrix(time, tempMatrix3);
        if (matrix) {
          const startFixed = Cesium.Matrix3.multiplyByVector(matrix, startPos, new Cesium.Cartesian3());
          const endFixed = Cesium.Matrix3.multiplyByVector(matrix, endPos, new Cesium.Cartesian3());
          return [startFixed, endFixed];
        }
        return [startPos, endPos];
      }, false);

      let trailEntity = viewer.entities.getById(trailId);
      if (!trailEntity) {
        // PolylineGlowMaterialProperty creates a beautiful futuristic glowing trail
        const glowMaterial = new Cesium.PolylineGlowMaterialProperty({
          glowPower: 0.18,
          taperPower: 0.8,
          color: new Cesium.Color(r, g, b, 0.8),
        });

        viewer.entities.add({
          id: trailId,
          name: `${mission.name} Trajectory Trail`,
          polyline: {
            positions: trailPositionsProperty,
            width: 3.5,
            material: glowMaterial,
            clampToGround: false,
          },
        });
      } else if (trailEntity.polyline) {
        trailEntity.polyline.positions = trailPositionsProperty;
      }
      (viewer.entities.getById(trailId) as any).show = layers.planets ?? true;
    });

    requestRender();
  }, [viewer, status, missions, layers.planets, requestRender]);

  // Sync layer visibility
  useEffect(() => {
    if (!viewer || status !== "ready") return;
    viewer.entities.values.forEach((e: any) => {
      if (e.id?.startsWith("ds-")) {
        e.show = layers.planets ?? true;
      }
    });
  }, [viewer, status, layers.planets]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (!viewer) return;
      viewer.entities.values.slice()
        .filter((e: any) => e.id?.startsWith("ds-"))
        .forEach((e: any) => { try { viewer.entities.remove(e); } catch {} });
    };
  }, [viewer]);

  return null;
}
