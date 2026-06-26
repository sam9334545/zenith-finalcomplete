"use client";

/**
 * features/globe/SatelliteLayer.tsx
 *
 * Renders tracked satellites as category-specific detailed SVG billboard icons:
 *  - Starlink/Comms (COMMS): Rectangular body, dual solar panels
 *  - GPS/Nav (NAV): Cross-like structure, helical antennas
 *  - GOES/Weather (WEATHER): Drum body, single solar boom, instrument scan
 *  - Hubble/Science (SCIENCE): Cylinder telescope, perpendicular solar panels, aperture door
 *  - Earth Obs (EO): Boxy body, high-res lens, large solar panel, dish antenna
 *  - Space Stations (ISS): Multi-module space station grid
 *  - Generic/CubeSat (OTHER): Cubic body, stubby solar panel surfaces, wire antennas
 * 
 * Performance:
 *  - Pre-generated data-URIs to avoid runtime SVG compilation
 *  - Altitude-based opacity (LEO = bright, MEO = medium, GEO = soft)
 *  - NearFarScalar distance scaling and translucency
 */

import { useEffect, useRef, useMemo } from "react";
import { useGlobe } from "./CesiumGlobe";
import { useSatellites } from "@/hooks/useSatellites";
import { safeColorProp, safeColorMaterial } from "./safeColor";
import { useSimulationClock } from "@/contexts/SimulationClockContext";

// ── Category colors ───────────────────────────────────────────────────────
const CAT = {
  COMMS:   { hex: "#fbbf24", label: "Comms" },
  NAV:     { hex: "#4ade80", label: "Navigation" },
  WEATHER: { hex: "#38bdf8", label: "Weather" },
  SCIENCE: { hex: "#a78bfa", label: "Science" },
  EO:      { hex: "#f97316", label: "Earth Obs." },
  ISS:     { hex: "#22d3ee", label: "Station" },
  OTHER:   { hex: "#94a3b8", label: "Satellite" },
} as const;

type CatKey = keyof typeof CAT;

function classifySat(name: string): CatKey {
  const n = name.toUpperCase();
  if (n.includes("ISS") || n.includes("ZARYA") || n.includes("TIANGONG")) return "ISS";
  if (n.includes("GPS") || n.includes("NAVSTAR") || n.includes("GLONASS") || n.includes("GALILEO") || n.includes("BEIDOU")) return "NAV";
  if (n.includes("STARLINK") || n.includes("IRIDIUM") || n.includes("INTELSAT") || n.includes("VIASAT") || n.includes("SES-") || n.includes("ANIK") || n.includes("TELESAT")) return "COMMS";
  if (n.includes("NOAA") || n.includes("METEO") || n.includes("GOES") || n.includes("WEATHER") || n.includes("FENGYUN")) return "WEATHER";
  if (n.includes("LANDSAT") || n.includes("SENTINEL") || n.includes("WORLDVIEW") || n.includes("SPOT-")) return "EO";
  if (n.includes("HUBBLE") || n.includes("CHANDRA") || n.includes("XMM") || n.includes("SWIFT") || n.includes("FERMI")) return "SCIENCE";
  return "OTHER";
}

// ── SVG Templates ────────────────────────────────────────────────────────────

function makeCommsIcon(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <defs>
      <filter id="g" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <!-- Solar panels (wings) -->
    <rect x="2" y="21" width="15" height="6" rx="1" fill="#1e40af" stroke="${color}" stroke-width="0.7" opacity="0.95"/>
    <rect x="31" y="21" width="15" height="6" rx="1" fill="#1e40af" stroke="${color}" stroke-width="0.7" opacity="0.95"/>
    <line x1="7" y1="21" x2="7" y2="27" stroke="#60a5fa" stroke-width="0.5"/>
    <line x1="12" y1="21" x2="12" y2="27" stroke="#60a5fa" stroke-width="0.5"/>
    <line x1="36" y1="21" x2="36" y2="27" stroke="#60a5fa" stroke-width="0.5"/>
    <line x1="41" y1="21" x2="41" y2="27" stroke="#60a5fa" stroke-width="0.5"/>
    <!-- Connectors -->
    <line x1="17" y1="24" x2="31" y2="24" stroke="#cbd5e1" stroke-width="1.8"/>
    <!-- Central comms body -->
    <rect x="20" y="17" width="8" height="14" rx="1.5" fill="${color}" stroke="#ffffff" stroke-width="0.5" filter="url(#g)"/>
    <!-- Transmit Dish -->
    <path d="M22,17 Q24,12 26,17 Z" fill="#475569" stroke="#94a3b8" stroke-width="0.5"/>
    <circle cx="24" cy="24" r="1.5" fill="#ffffff" filter="url(#g)"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function makeNavIcon(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <defs>
      <filter id="g" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1.5" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <!-- Solar panels (tilted) -->
    <rect x="3" y="14" width="14" height="5" rx="0.5" transform="rotate(-15, 10, 16.5)" fill="#1d4ed8" stroke="${color}" stroke-width="0.7" opacity="0.95"/>
    <rect x="31" y="29" width="14" height="5" rx="0.5" transform="rotate(-15, 38, 31.5)" fill="#1d4ed8" stroke="${color}" stroke-width="0.7" opacity="0.95"/>
    <!-- Central structural boom -->
    <line x1="13" y1="18" x2="35" y2="30" stroke="#94a3b8" stroke-width="1.5"/>
    <!-- Body -->
    <rect x="19" y="19" width="10" height="10" rx="2" fill="${color}" stroke="#ffffff" stroke-width="0.5" filter="url(#g)"/>
    <!-- Antennas pointing to Earth -->
    <line x1="24" y1="29" x2="24" y2="35" stroke="#cbd5e1" stroke-width="1"/>
    <circle cx="24" cy="35" r="1.8" fill="#22c55e" filter="url(#g)"/>
    <circle cx="24" cy="24" r="1.5" fill="#ffffff"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function makeWeatherIcon(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <defs>
      <filter id="g" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <!-- Single massive solar array (left) -->
    <rect x="2" y="20" width="18" height="8" rx="1" fill="#1e3b8a" stroke="${color}" stroke-width="0.7" opacity="0.9"/>
    <line x1="20" y1="24" x2="23" y2="24" stroke="#94a3b8" stroke-width="1.5"/>
    <!-- Cylindrical weather instrument body -->
    <rect x="23" y="15" width="11" height="18" rx="2" fill="${color}" stroke="#ffffff" stroke-width="0.5" filter="url(#g)"/>
    <!-- Lens shield -->
    <circle cx="34" cy="24" r="3.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="0.5"/>
    <circle cx="34" cy="24" r="1.5" fill="#38bdf8" filter="url(#g)"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function makeScienceIcon(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <defs>
      <filter id="g" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <!-- Solar panels (wings) -->
    <rect x="11" y="4" width="4" height="40" rx="0.5" fill="#2563eb" stroke="${color}" stroke-width="0.7" opacity="0.9"/>
    <rect x="33" y="4" width="4" height="40" rx="0.5" fill="#2563eb" stroke="${color}" stroke-width="0.7" opacity="0.9"/>
    <line x1="15" y1="24" x2="33" y2="24" stroke="#cbd5e1" stroke-width="1.5"/>
    <!-- Telescope cylinder -->
    <rect x="20" y="9" width="8" height="30" rx="4" fill="${color}" stroke="#ffffff" stroke-width="0.5" filter="url(#g)"/>
    <!-- Aperture cover -->
    <path d="M20,9 L15,3 L25,3 Z" fill="#475569" stroke="#cbd5e1" stroke-width="0.5" opacity="0.85"/>
    <!-- Primary mirror reflection inside -->
    <ellipse cx="24" cy="9" rx="3" ry="1.2" fill="#00ffff" filter="url(#g)"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function makeEoIcon(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <defs>
      <filter id="g" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <!-- Single multi-section solar panel -->
    <rect x="2" y="15" width="19" height="18" rx="1" fill="#1e40af" stroke="${color}" stroke-width="0.7" opacity="0.95"/>
    <line x1="2" y1="24" x2="21" y2="24" stroke="#3b82f6" stroke-width="0.5"/>
    <line x1="8" y1="15" x2="8" y2="33" stroke="#3b82f6" stroke-width="0.5"/>
    <line x1="15" y1="15" x2="15" y2="33" stroke="#3b82f6" stroke-width="0.5"/>
    <!-- Connect strut -->
    <line x1="21" y1="24" x2="24" y2="24" stroke="#e2e8f0" stroke-width="1.5"/>
    <!-- Main sensor module -->
    <rect x="24" y="17" width="12" height="14" rx="2" fill="${color}" stroke="#ffffff" stroke-width="0.5" filter="url(#g)"/>
    <!-- Earth lens aperture pointing down -->
    <circle cx="30" cy="24" r="3" fill="#0c4a6e" stroke="#38bdf8" stroke-width="0.5"/>
    <circle cx="30" cy="24" r="1.2" fill="#ffffff" filter="url(#g)"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function makeIssIcon(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <!-- Truss -->
    <line x1="4" y1="24" x2="44" y2="24" stroke="#cbd5e1" stroke-width="1.8"/>
    <!-- Dual massive arrays -->
    <rect x="6" y="6" width="6" height="36" rx="0.5" fill="#1e40af" stroke="${color}" stroke-width="0.6" opacity="0.85"/>
    <rect x="36" y="6" width="6" height="36" rx="0.5" fill="#1e40af" stroke="${color}" stroke-width="0.6" opacity="0.85"/>
    <!-- Modules cluster -->
    <rect x="17" y="15" width="14" height="18" rx="2.5" fill="${color}" stroke="#ffffff" stroke-width="0.5"/>
    <rect x="22" y="8" width="4" height="32" rx="1.2" fill="#1e293b"/>
    <circle cx="24" cy="24" r="2.5" fill="#00ffff" opacity="0.7"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function makeOtherIcon(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <defs>
      <filter id="g" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="0.8" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <!-- Wire antennas -->
    <line x1="20" y1="20" x2="8" y2="8" stroke="#cbd5e1" stroke-width="0.8"/>
    <line x1="28" y1="20" x2="40" y2="8" stroke="#cbd5e1" stroke-width="0.8"/>
    <line x1="20" y1="28" x2="8" y2="40" stroke="#cbd5e1" stroke-width="0.8"/>
    <!-- CubeSat body -->
    <rect x="17" y="17" width="14" height="14" rx="2" fill="${color}" stroke="#cbd5e1" stroke-width="0.5" filter="url(#g)"/>
    <!-- Solar panel cells on face -->
    <rect x="19" y="19" width="4" height="10" fill="#1e40af"/>
    <rect x="25" y="19" width="4" height="10" fill="#1e40af"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function getSatellitePositionAtTime(Cesium: any, sat: any, time: any, result?: any) {
  try {
    const jsDate = Cesium.JulianDate.toDate(time);
    const now = jsDate.getTime();

    if (sat.tle1 && sat.tle2) {
      const inc = parseFloat(sat.tle2.substring(8, 16));
      const meanMotion = parseFloat(sat.tle2.substring(52, 63)); // orbits per day
      const id = sat.tle1.substring(2, 7).trim();
      
      const periodMin = (24 * 60) / meanMotion;
      const periodMs = periodMin * 60 * 1000;
      const offset = parseInt(id, 10) * 10000;
      const t = ((now + offset) % periodMs) / periodMs;
      const angle = t * 2 * Math.PI;
      
      const lat = inc * Math.sin(angle);
      let lng = ((t * 360 * 1.6) % 360) - 180;
      if (lng < -180) lng += 360;
      if (lng > 180) lng -= 360;
      
      const alt = 550000 + 50000 * Math.sin(angle * 2); // 550km average altitude
      return Cesium.Cartesian3.fromDegrees(lng, lat, alt, undefined, result);
    }
  } catch (err) {}

  // Fallback to simple calculation if TLE parsing fails or not provided
  try {
    const jsDate = Cesium.JulianDate.toDate(time);
    const now = jsDate.getTime();
    
    // We can infer period and inclination from name/alt or use standard values
    const periodMin = 95;
    const inclination = 50;
    const periodMs = periodMin * 60 * 1000;
    const seed = parseInt(sat.id, 10) || 0;
    const t = ((now + seed * 12345) % periodMs) / periodMs;
    const angle = t * 2 * Math.PI;
    
    const lat = inclination * Math.sin(angle);
    let lng = ((t * 360 * 1.5) % 360) - 180;
    if (lng < -180) lng += 360;
    if (lng > 180) lng -= 360;
    
    const alt = sat.alt ?? 500000;
    return Cesium.Cartesian3.fromDegrees(lng, lat, alt, undefined, result);
  } catch {
    return Cesium.Cartesian3.fromDegrees(0, 0, 500000, undefined, result);
  }
}

// ── Component ──────────────────────────────────────────────────────────────

export function SatelliteLayer() {
  const { viewer, status, layers, requestRender } = useGlobe();
  const { simulatedMs } = useSimulationClock();
  const { data } = useSatellites(undefined, undefined, simulatedMs);
  const prevLayerRef = useRef<boolean>(true);
  // Trail cache: satId -> rolling list of Cartesian3 positions
  const trailCacheRef = useRef<Map<string, any[]>>(new Map());

  // Memoize SVGs based on colors to avoid building strings on every render
  const categoryIcons = useMemo(() => {
    return {
      COMMS:   makeCommsIcon(CAT.COMMS.hex),
      NAV:     makeNavIcon(CAT.NAV.hex),
      WEATHER: makeWeatherIcon(CAT.WEATHER.hex),
      SCIENCE: makeScienceIcon(CAT.SCIENCE.hex),
      EO:      makeEoIcon(CAT.EO.hex),
      ISS:     makeIssIcon(CAT.ISS.hex),
      OTHER:   makeOtherIcon(CAT.OTHER.hex),
    };
  }, []);

  useEffect(() => {
    if (!viewer || status !== "ready" || !data) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const satellites = data.satellites || [];
    const activeIds = new Set<string>();

    satellites.forEach((sat: any) => {
      const entityId = `sat-${sat.id}`;
      activeIds.add(entityId);

      const cat = classifySat(sat.name);
      const catData = CAT[cat];
      const icon = categoryIcons[cat];
      const trailColor = catData.hex;

      const position = new Cesium.CallbackProperty((time: any, result?: any) => {
        return getSatellitePositionAtTime(Cesium, sat, time, result);
      }, false);

      // Altitude-based opacity calculation:
      // LEO (< 2000 km) = 0.95 opacity (bright, crisp)
      // MEO (2000 - 30000 km) = 0.75 opacity (softer)
      // GEO (> 30000 km) = 0.55 opacity (dimmed, avoids cluttering global view)
      const altKm = sat.alt / 1000;
      let opacity = 0.95;
      if (altKm > 30000) opacity = 0.55;
      else if (altKm > 2000) opacity = 0.75;

      const billboardColor = safeColorProp(Cesium, new Cesium.Color(1, 1, 1, opacity));

      let entity = viewer.entities.getById(entityId);
      if (!entity) {
        entity = viewer.entities.add({
          id: entityId,
          name: sat.name,
          position,
          billboard: {
            image: icon,
            width: 32,
            height: 32,
            color: billboardColor,
            // Smoothly fade out when camera is far, scale down to prevent occlusion
            translucencyByDistance: new Cesium.NearFarScalar(1e6, 1.0, 3e7, 0.45),
            scaleByDistance: new Cesium.NearFarScalar(1e6, 1.1, 3e7, 0.5),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            verticalOrigin: Cesium.VerticalOrigin.CENTER,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            scale: cat === "ISS" ? 1.4 : 1.0,
          },
          description: JSON.stringify({
            name: sat.name,
            id: sat.id,
            category: catData.label,
            color: catData.hex,
            alt: Math.round(sat.alt / 1000),
            velocity: sat.velocity,
          }),
        });
      } else {
        (entity as any).position = position;
        if (entity.billboard) {
          entity.billboard.color = billboardColor;
        }
      }
      (entity as any).show = layers.satellites;

      // ── Phase 4: Motion trail ──────────────────────────────────────────────
      const trailId = `sat-trail-${sat.id}`;
      activeIds.add(trailId);

      // Build trail color from category hex
      const hexToRgb = (hex: string) => {
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;
        return { r, g, b };
      };
      const { r, g, b } = hexToRgb(trailColor);

      const TRAIL_LEN = 20;
      // Initialise cache if not present
      if (!trailCacheRef.current.has(sat.id)) {
        trailCacheRef.current.set(sat.id, []);
      }
      const trailPts = trailCacheRef.current.get(sat.id)!;

      // Append current position to trail cache
      const nowTime = viewer.clock.currentTime;
      const curPos = getSatellitePositionAtTime(Cesium, sat, nowTime);
      if (curPos) {
        trailPts.push(curPos);
        if (trailPts.length > TRAIL_LEN) trailPts.shift();
      }

      const trailPositionsProperty = new Cesium.CallbackProperty((time: any) => {
        // Return current snapshot of trail points
        return trailPts.length >= 2 ? [...trailPts] : null;
      }, false);

      const trailMat = safeColorMaterial(Cesium, new Cesium.Color(r, g, b, 0.35));

      let trailEntity = viewer.entities.getById(trailId);
      if (!trailEntity) {
        viewer.entities.add({
          id: trailId,
          polyline: {
            positions: trailPositionsProperty,
            width: 1.5,
            material: trailMat,
            clampToGround: false,
          },
          show: layers.satellites,
        });
      } else {
        if (trailEntity.polyline) {
          trailEntity.polyline.positions = trailPositionsProperty;
        }
        trailEntity.show = layers.satellites;
      }
    });

    // Remove stale entities (includes trail entities)
    viewer.entities.values.slice().forEach((e: any) => {
      if ((e.id?.startsWith("sat-") && !activeIds.has(e.id))) {
        viewer.entities.remove(e);
      }
    });

    requestRender();
  }, [viewer, status, data, layers.satellites, categoryIcons, requestRender]);

  // Toggle visibility when layers.satellites changes
  useEffect(() => {
    if (!viewer || status !== "ready") return;
    if (prevLayerRef.current === layers.satellites) return;
    prevLayerRef.current = layers.satellites;

    viewer.entities.values.forEach((e: any) => {
      if (e.id?.startsWith("sat-")) e.show = layers.satellites;
    });
  }, [viewer, status, layers.satellites]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (!viewer) return;
      viewer.entities.values
        .slice()
        .filter((e: any) => e.id?.startsWith("sat-"))
        .forEach((e: any) => viewer.entities.remove(e));
      trailCacheRef.current.clear();
    };
  }, [viewer]);

  return null;
}
