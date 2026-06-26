"use client";

/**
 * features/globe/IssLayer.tsx
 *
 * ISS tracking layer with:
 *  - Detailed 80×80 SVG billboard (accurate T-truss with 8 solar arrays + radiators)
 *  - Progressive orbit arc: 60° arc behind + 120° ahead of current position
 *  - Continuous follow-camera mode (preUpdate loop) when followIss=true
 */

import { useEffect, useMemo, useRef } from "react";
import { useIssPosition } from "@/hooks/useIss";
import { useGlobe } from "./CesiumGlobe";
import { safeColorProp, safeColorMaterial } from "./safeColor";
import { useSimulationClock } from "@/contexts/SimulationClockContext";

// ── Constants ────────────────────────────────────────────────────────────────
const ORBIT_INCLINATION_DEG = 51.64;
const ORBIT_ALTITUDE_DEFAULT = 408; // km
const ARC_BEHIND_DEG = 60;
const ARC_AHEAD_DEG  = 120;
const ARC_POINTS     = 90;

// ── Orbit math ───────────────────────────────────────────────────────────────

function toRad(deg: number) { return (deg * Math.PI) / 180; }

/**
 * Builds a partial orbit arc (from startAngle to endAngle) around Earth
 * centered on the ISS's current longitude/latitude phase.
 */
function buildArcPositions(
  currLat: number,
  currLng: number,
  altitudeKm: number,
  startDeg: number,
  endDeg: number,
  points: number
): number[] {
  const positions: number[] = [];
  const incRad = toRad(ORBIT_INCLINATION_DEG);
  // ISS longitudinal phase relative to current position
  const phase = toRad(currLng);

  for (let i = 0; i <= points; i++) {
    const frac = i / points;
    const angleDeg = startDeg + frac * (endDeg - startDeg);
    const angleRad = toRad(angleDeg);

    // Parametric orbit: tilt by inclination around rotated plane
    const lng = currLng + angleDeg;
    const lat = ORBIT_INCLINATION_DEG * Math.sin(angleRad - phase);
    const alt = (altitudeKm + 6371) * 1000; // meters ASL
    positions.push(lng, lat, alt);
  }
  return positions;
}

// ── ISS Billboard SVG ────────────────────────────────────────────────────────
// Accurate T-truss layout: 8 solar array wings (4 left, 4 right), 2 radiator
// panels, central hab module cluster, Soyuz capsule indicator.

const ISS_SVG = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
  <defs>
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="2.5" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="softglow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1.2" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <linearGradient id="sp" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e40af"/>
      <stop offset="40%" stop-color="#2563eb"/>
      <stop offset="60%" stop-color="#1d4ed8"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
    <linearGradient id="mod" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="50%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <linearGradient id="rad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#be185d" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#9d174d" stop-opacity="0.6"/>
    </linearGradient>
  </defs>

  <!-- Outer halo -->
  <circle cx="40" cy="40" r="36" fill="none" stroke="#00ffff" stroke-width="0.5" opacity="0.18"/>

  <!-- ── Left solar arrays (port side) ── -->
  <!-- P6 outer -->
  <rect x="2"  y="12" width="14" height="6" rx="1" fill="url(#sp)" opacity="0.9" filter="url(#softglow)"/>
  <rect x="2"  y="20" width="14" height="6" rx="1" fill="url(#sp)" opacity="0.85"/>
  <!-- P4 inner -->
  <rect x="7"  y="30" width="12" height="5" rx="1" fill="url(#sp)" opacity="0.9"/>
  <rect x="7"  y="37" width="12" height="5" rx="1" fill="url(#sp)" opacity="0.85"/>
  <!-- Solar panel cell lines -->
  <line x1="5"  y1="12" x2="5"  y2="42" stroke="#93c5fd" stroke-width="0.4" opacity="0.4"/>
  <line x1="9"  y1="12" x2="9"  y2="42" stroke="#93c5fd" stroke-width="0.4" opacity="0.4"/>
  <line x1="13" y1="12" x2="13" y2="42" stroke="#93c5fd" stroke-width="0.4" opacity="0.4"/>

  <!-- ── Right solar arrays (starboard side) ── -->
  <!-- S6 outer -->
  <rect x="64" y="12" width="14" height="6" rx="1" fill="url(#sp)" opacity="0.9" filter="url(#softglow)"/>
  <rect x="64" y="20" width="14" height="6" rx="1" fill="url(#sp)" opacity="0.85"/>
  <!-- S4 inner -->
  <rect x="61" y="30" width="12" height="5" rx="1" fill="url(#sp)" opacity="0.9"/>
  <rect x="61" y="37" width="12" height="5" rx="1" fill="url(#sp)" opacity="0.85"/>
  <line x1="66" y1="12" x2="66" y2="42" stroke="#93c5fd" stroke-width="0.4" opacity="0.4"/>
  <line x1="70" y1="12" x2="70" y2="42" stroke="#93c5fd" stroke-width="0.4" opacity="0.4"/>
  <line x1="74" y1="12" x2="74" y2="42" stroke="#93c5fd" stroke-width="0.4" opacity="0.4"/>

  <!-- ── Main truss (ITS) ── -->
  <rect x="16" y="37" width="48" height="6" rx="1.5" fill="#334155" stroke="#475569" stroke-width="0.5"/>
  <line x1="16" y1="40" x2="64" y2="40" stroke="#64748b" stroke-width="0.8"/>

  <!-- ── Radiator panels (Z1/Z3 truss radiators) ── -->
  <rect x="22" y="46" width="10" height="16" rx="1" fill="url(#rad)" opacity="0.75"/>
  <rect x="48" y="46" width="10" height="16" rx="1" fill="url(#rad)" opacity="0.75"/>
  <line x1="27" y1="46" x2="27" y2="62" stroke="#f472b6" stroke-width="0.4" opacity="0.5"/>
  <line x1="53" y1="46" x2="53" y2="62" stroke="#f472b6" stroke-width="0.4" opacity="0.5"/>

  <!-- ── Central module cluster ── -->
  <!-- Zarya (FGB) -->
  <rect x="27" y="28" width="12" height="14" rx="2" fill="url(#mod)" stroke="#38bdf8" stroke-width="1"/>
  <!-- Zvezda (SM) -->
  <rect x="39" y="30" width="14" height="10" rx="2" fill="url(#mod)" stroke="#0ea5e9" stroke-width="0.8"/>
  <!-- Unity (Node 1) -->
  <rect x="33" y="32" width="8" height="8"  rx="2" fill="#0c1a2e" stroke="#7dd3fc" stroke-width="0.8"/>

  <!-- Module windows -->
  <circle cx="33" cy="36" r="1.5" fill="#bae6fd" opacity="0.9" filter="url(#softglow)"/>
  <circle cx="37" cy="36" r="1.5" fill="#bae6fd" opacity="0.9" filter="url(#softglow)"/>
  <circle cx="42" cy="36" r="1.5" fill="#bae6fd" opacity="0.8"/>

  <!-- Cupola -->
  <ellipse cx="33" cy="42" rx="4" ry="2.5" fill="#0c4a6e" stroke="#38bdf8" stroke-width="0.7"/>
  <ellipse cx="33" cy="42" rx="2" ry="1.2" fill="#7dd3fc" opacity="0.6"/>

  <!-- Soyuz docked indicator (bottom) -->
  <rect x="36" y="48" width="8" height="10" rx="1.5" fill="#1c1917" stroke="#a16207" stroke-width="0.6"/>
  <ellipse cx="40" cy="56" rx="3" ry="1.5" fill="#78350f" opacity="0.8"/>

  <!-- ── P1/S1 truss struts ── -->
  <line x1="19" y1="38" x2="22" y2="28" stroke="#64748b" stroke-width="0.8"/>
  <line x1="61" y1="38" x2="58" y2="28" stroke="#64748b" stroke-width="0.8"/>

  <!-- ── Core glow ── -->
  <circle cx="40" cy="38" r="5"   fill="#00ffff" opacity="0.08" filter="url(#glow)"/>
  <circle cx="40" cy="38" r="2.5" fill="#00ffff" opacity="0.7"  filter="url(#glow)"/>
  <circle cx="40" cy="38" r="1.2" fill="#ffffff" opacity="0.95"/>
</svg>
`)}`;

// ── Props ─────────────────────────────────────────────────────────────────────

interface IssLayerProps {
  followIss: boolean;
}

function getIssPositionAtTime(Cesium: any, liveData: any, time: any, result?: any) {
  try {
    const jsDate = Cesium.JulianDate.toDate(time);
    const now = jsDate.getTime();
    
    // If we are close to real time (within 10s), and liveData is available, use liveData
    const timeDiff = Math.abs(now - Date.now());
    if (timeDiff < 10000 && liveData && typeof liveData.latitude === "number") {
      return Cesium.Cartesian3.fromDegrees(liveData.longitude, liveData.latitude, liveData.altitude * 1000, undefined, result);
    }
    
    // Otherwise, use analytical propagation
    const periodMs = 92.8 * 60 * 1000; // 92.8 minutes orbit period
    const t = (now % periodMs) / periodMs;
    const angle = t * 2 * Math.PI;
    const inclination = 51.64;
    const lat = inclination * Math.sin(angle);
    let lng = ((t * 360 * 1.5) % 360) - 180;
    if (lng < -180) lng += 360;
    if (lng > 180) lng -= 360;
    const alt = (418 + 5 * Math.sin(angle)) * 1000;
    
    return Cesium.Cartesian3.fromDegrees(lng, lat, alt, undefined, result);
  } catch {
    return Cesium.Cartesian3.fromDegrees(0, 0, 400000, undefined, result);
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export function IssLayer({ followIss }: IssLayerProps) {
  const { viewer, status, layers, requestRender } = useGlobe();
  const { simulatedMs } = useSimulationClock();
  const { data } = useIssPosition(simulatedMs);

  // Track previous follow state to avoid repeat camera setup
  const followRef    = useRef(false);
  const preUpdateRef = useRef<any>(null);

  // ── Main entity + orbit ───────────────────────────────────────────────────
  useEffect(() => {
    if (!viewer || status !== "ready") return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const whiteProp = safeColorProp(Cesium, new Cesium.Color(1, 1, 1, 1));
    const blackProp = safeColorProp(Cesium, new Cesium.Color(0, 0, 0, 1));

    const position = new Cesium.CallbackProperty((time: any, result?: any) => {
      return getIssPositionAtTime(Cesium, data, time, result);
    }, false);

    // ── ISS billboard entity ─────────────────────────────────────────────
    let issEntity = viewer.entities.getById("iss-marker");
    if (!issEntity) {
      issEntity = viewer.entities.add({
        id:   "iss-marker",
        name: "International Space Station",
        position,
        billboard: {
          image:  ISS_SVG,
          width:  56,
          height: 56,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          verticalOrigin:   Cesium.VerticalOrigin.CENTER,
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          scaleByDistance:  new Cesium.NearFarScalar(1e6, 1.2, 2e7, 0.4),
        },
        label: {
          text:       "ISS",
          font:       "bold 13px 'Inter', Arial, sans-serif",
          fillColor:  whiteProp,
          outlineColor: blackProp,
          outlineWidth: 2,
          style:      Cesium.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new Cesium.Cartesian2(0, -38),
          showBackground:    true,
          backgroundColor:   new Cesium.ConstantProperty(new Cesium.Color(0, 0.06, 0.15, 0.82)),
          backgroundPadding: new Cesium.Cartesian2(8, 4),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          scaleByDistance: new Cesium.NearFarScalar(1e6, 1.0, 2e7, 0.0),
        },
        description: JSON.stringify({
          type:      "iss",
          altitude:  data?.altitude ?? 415,
          velocity:  data?.velocity ?? 27600,
          latitude:  data?.latitude ?? 0,
          longitude: data?.longitude ?? 0,
        }),
      });
    } else {
      (issEntity as any).position = position;
    }
    issEntity.show = layers.iss ?? true;

    // ── Behind orbit arc (faded, trail) ──────────────────────────────────
    const behindPositionsProperty = new Cesium.CallbackProperty((time: any, result?: any) => {
      const pos = getIssPositionAtTime(Cesium, data, time);
      const carto = Cesium.Cartographic.fromCartesian(pos);
      if (!carto) return [];
      const currLat = Cesium.Math.toDegrees(carto.latitude);
      const currLng = Cesium.Math.toDegrees(carto.longitude);
      const altitudeKm = carto.height / 1000;
      
      const points = buildArcPositions(
        currLat, currLng, altitudeKm,
        -ARC_BEHIND_DEG, 0, Math.round(ARC_POINTS * ARC_BEHIND_DEG / (ARC_BEHIND_DEG + ARC_AHEAD_DEG))
      );
      return Cesium.Cartesian3.fromDegreesArrayHeights(points, undefined, result);
    }, false);

    const behindMat  = safeColorMaterial(Cesium, new Cesium.Color(0, 1, 1, 0.30));
    let behindEntity = viewer.entities.getById("iss-orbit-behind");
    if (!behindEntity) {
      behindEntity = viewer.entities.add({
        id: "iss-orbit-behind",
        polyline: {
          positions:    behindPositionsProperty,
          width:        2.5,
          material:     behindMat,
          clampToGround: false,
        },
      });
    } else if (behindEntity.polyline) {
      behindEntity.polyline.positions = behindPositionsProperty;
    }
    behindEntity.show = layers.orbitPaths ?? false;

    // ── Ahead orbit arc (dashed prediction line) ────────────────────────
    const aheadPositionsProperty = new Cesium.CallbackProperty((time: any, result?: any) => {
      const pos = getIssPositionAtTime(Cesium, data, time);
      const carto = Cesium.Cartographic.fromCartesian(pos);
      if (!carto) return [];
      const currLat = Cesium.Math.toDegrees(carto.latitude);
      const currLng = Cesium.Math.toDegrees(carto.longitude);
      const altitudeKm = carto.height / 1000;
      
      const points = buildArcPositions(
        currLat, currLng, altitudeKm,
        0, ARC_AHEAD_DEG, Math.round(ARC_POINTS * ARC_AHEAD_DEG / (ARC_BEHIND_DEG + ARC_AHEAD_DEG))
      );
      return Cesium.Cartesian3.fromDegreesArrayHeights(points, undefined, result);
    }, false);

    // Use PolylineDashMaterialProperty for a dashed prediction look
    let aheadMat: any;
    try {
      aheadMat = new Cesium.PolylineDashMaterialProperty({
        color: new Cesium.Color(0, 1, 1, 0.65),
        dashLength: 16,
        dashPattern: 0xFF00,
      });
    } catch {
      aheadMat = safeColorMaterial(Cesium, new Cesium.Color(0, 1, 1, 0.55));
    }

    let aheadEntity = viewer.entities.getById("iss-orbit-ahead");
    if (!aheadEntity) {
      aheadEntity = viewer.entities.add({
        id: "iss-orbit-ahead",
        polyline: {
          positions:    aheadPositionsProperty,
          width:        2,
          material:     aheadMat,
          clampToGround: false,
        },
      });
    } else if (aheadEntity.polyline) {
      aheadEntity.polyline.positions = aheadPositionsProperty;
    }
    aheadEntity.show = layers.orbitPaths ?? false;

    requestRender();
  }, [viewer, status, data, layers.iss, layers.orbitPaths, requestRender]);

  // ── Continuous follow-camera via native trackedEntity ──────────────────────
  useEffect(() => {
    if (!viewer || status !== "ready") return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    if (!followIss) {
      if (viewer.trackedEntity && viewer.trackedEntity.id === "iss-marker") {
        try { viewer.trackedEntity = undefined; } catch {}
      }
      followRef.current = false;
      return;
    }

    const issEntity = viewer.entities.getById("iss-marker");
    if (!issEntity) return;

    // Use native trackedEntity for smooth, interactive ISS tracking
    viewer.trackedEntity = issEntity;

    const time = viewer.clock.currentTime;
    const issPosInit = getIssPositionAtTime(Cesium, data, time);
    const cartoInit = Cesium.Cartographic.fromCartesian(issPosInit);

    // One-shot cinematic fly-in on activation
    if (!followRef.current && cartoInit) {
      followRef.current = true;
      try {
        const lat = Cesium.Math.toDegrees(cartoInit.latitude);
        const lng = Cesium.Math.toDegrees(cartoInit.longitude);
        viewer.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(
            lng, lat, (cartoInit.height / 1000 + 800) * 1000
          ),
          duration: 2.8,
          easingFunction: Cesium.EasingFunction.QUARTIC_IN_OUT,
        });
      } catch {}
    }

    return () => {
      followRef.current = false;
      if (viewer && !viewer.isDestroyed()) {
        if (viewer.trackedEntity && viewer.trackedEntity.id === "iss-marker") {
          try { viewer.trackedEntity = undefined; } catch {}
        }
        try { viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY); } catch {}
      }
    };
  }, [viewer, status, followIss, data]);

  // ── Toggle visibility when layer changes ──────────────────────────────────
  useEffect(() => {
    if (!viewer || status !== "ready") return;
    const show = layers.iss ?? true;
    const issE = viewer.entities.getById("iss-marker");
    if (issE) issE.show = show;
  }, [viewer, status, layers.iss]);

  useEffect(() => {
    if (!viewer || status !== "ready") return;
    const show = layers.orbitPaths ?? false;
    const b = viewer.entities.getById("iss-orbit-behind");
    const a = viewer.entities.getById("iss-orbit-ahead");
    if (b) b.show = show;
    if (a) a.show = show;
  }, [viewer, status, layers.orbitPaths]);

  // ── Cleanup ───────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (!viewer) return;
      ["iss-marker", "iss-orbit-behind", "iss-orbit-ahead"].forEach(id => {
        viewer.entities.removeById(id);
      });
      if (viewer && !viewer.isDestroyed()) {
        if (viewer.trackedEntity && viewer.trackedEntity.id === "iss-marker") {
          try { viewer.trackedEntity = undefined; } catch {}
        }
      }
      if (preUpdateRef.current) {
        try { viewer.scene.preUpdate.removeEventListener(preUpdateRef.current); } catch {}
      }
      const Cesium = (window as any).Cesium;
      if (Cesium) {
        try { viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY); } catch {}
      }
    };
  }, [viewer]);

  return null;
}
