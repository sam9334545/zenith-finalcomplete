"use client";

/**
 * features/globe/MeteorLayer.tsx
 *
 * Visualises active meteor showers on the Cesium globe.
 * - Draws a glowing radiant point for each active shower
 * - Periodically shoots animated meteor trails across the sky
 */

import { useEffect, useRef } from "react";
import { useGlobe } from "./CesiumGlobe";
import { safeColorProp, safeColorMaterial } from "./safeColor";
import { useSimulationClock } from "@/contexts/SimulationClockContext";

interface MeteorShower {
  id: string;
  name: string;
  ra: number;   // Right Ascension (degrees)
  dec: number;  // Declination (degrees)
  peakDate: string;
  zhr: number;  // Zenith Hourly Rate
  color: string;
  isActive: boolean;
}

const METEOR_SHOWERS: MeteorShower[] = [
  { id: "perseids",    name: "Perseids",    ra: 48,  dec: 58,  peakDate: "Aug 12", zhr: 100, color: "#60a5fa", isActive: false },
  { id: "geminids",   name: "Geminids",   ra: 112, dec: 33,  peakDate: "Dec 14", zhr: 150, color: "#c084fc", isActive: false },
  { id: "leonids",    name: "Leonids",    ra: 152, dec: 22,  peakDate: "Nov 17", zhr: 20,  color: "#fb923c", isActive: false },
  { id: "quadrantids",name: "Quadrantids",ra: 230, dec: 49,  peakDate: "Jan 3",  zhr: 120, color: "#34d399", isActive: false },
  { id: "eta_aquariids",name:"Eta Aquariids",ra:338,dec:-1, peakDate: "May 6",  zhr: 60,  color: "#fbbf24", isActive: false },
  { id: "orionids",   name: "Orionids",   ra: 95,  dec: 16,  peakDate: "Oct 21", zhr: 25,  color: "#e879f9", isActive: false },
  { id: "taurids",    name: "Taurids",    ra: 58,  dec: 22,  peakDate: "Nov 5",  zhr: 10,  color: "#f87171", isActive: false },
];

// Determine active showers based on current month
function getActiveShowers(showers: MeteorShower[], month: number): MeteorShower[] {
  const activityMap: Record<number, string[]> = {
    0: ["quadrantids"],
    4: ["eta_aquariids"],
    7: ["perseids"],
    9: ["orionids"],
    10: ["leonids", "taurids"],
    11: ["geminids"],
  };
  const active = activityMap[month] || [];
  // Always show a few for demo
  const demoActive = active.length > 0 ? active : ["perseids", "geminids"];
  return showers.map(s => ({ ...s, isActive: demoActive.includes(s.id) }));
}

export function MeteorLayer() {
  const { viewer, status, layers, requestRender } = useGlobe();
  const { simulatedMs } = useSimulationClock();
  const trailTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!viewer || status !== "ready") return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const showers = getActiveShowers(METEOR_SHOWERS, new Date(simulatedMs).getUTCMonth());

    // Draw radiant points for each shower
    showers.forEach((shower) => {
      const entityId = `meteor-radiant-${shower.id}`;
      if (viewer.entities.getById(entityId)) return;

      const altitude = 150_000_000; // 150,000 km – sky sphere
      const position = Cesium.Cartesian3.fromDegrees(shower.ra, shower.dec, altitude);

      const baseAlpha = shower.isActive ? 1.0 : 0.3;
      const colorHex = shower.color;
      const rgb = parseInt(colorHex.slice(1), 16);
      const r = ((rgb >> 16) & 255) / 255;
      const gv = ((rgb >> 8) & 255) / 255;
      const bv = (rgb & 255) / 255;

      const pointColor = safeColorProp(Cesium, new Cesium.Color(r, gv, bv, baseAlpha));
      const labelColor = safeColorProp(Cesium, new Cesium.Color(r, gv, bv, 1.0));
      const outlineColor = safeColorProp(Cesium, new Cesium.Color(0, 0, 0, 1));

      viewer.entities.add({
        id: entityId,
        name: shower.name,
        position,
        point: {
          pixelSize: shower.isActive ? 16 : 8,
          color: pointColor,
          outlineColor,
          outlineWidth: shower.isActive ? 2 : 1,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: `${shower.name}\nPeak: ${shower.peakDate}  ZHR: ${shower.zhr}`,
          font: `${shower.isActive ? "bold " : ""}11px monospace`,
          fillColor: labelColor,
          outlineColor,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new Cesium.Cartesian2(0, -24),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        description: `
          <div style="padding:12px;background:#0a0d1e;color:#e8e9f0;border-radius:8px;max-width:240px;font-family:monospace">
            <b style="color:${shower.color}">${shower.name}</b><br/>
            <span style="color:#9091af">Peak Date: ${shower.peakDate}</span><br/>
            <span style="color:#9091af">Max ZHR: ${shower.zhr}/hr</span><br/>
            <span style="color:#9091af">Radiant: RA ${shower.ra}° Dec ${shower.dec}°</span><br/>
            <span style="color:${shower.isActive ? "#4ade80" : "#f87171"}">${shower.isActive ? "● ACTIVE NOW" : "○ Inactive"}</span>
          </div>
        `,
        show: layers.constellations,
      });
    });

    // Animated meteor trails for active showers
    const shootMeteor = () => {
      if (!viewer || viewer.isDestroyed()) return;
      const activeShowers = showers.filter(s => s.isActive);
      if (activeShowers.length === 0) return;

      const shower = activeShowers[Math.floor(Math.random() * activeShowers.length)];
      if (!shower) return;

      const rgb = parseInt(shower.color.slice(1), 16);
      const r = ((rgb >> 16) & 255) / 255;
      const gv = ((rgb >> 8) & 255) / 255;
      const bv = (rgb & 255) / 255;

      // Random trail spanning ~30 degrees across the sky
      const ra1 = shower.ra + (Math.random() - 0.5) * 40;
      const dec1 = shower.dec + (Math.random() - 0.5) * 30;
      const ra2 = ra1 + (Math.random() - 0.5) * 15;
      const dec2 = dec1 - 8 - Math.random() * 15;
      const alt = 120_000_000 + Math.random() * 60_000_000;

      const trailId = `meteor-trail-${simulatedMs}-${Math.random()}`;
      const mat = safeColorMaterial(Cesium, new Cesium.Color(r, gv, bv, 0.85));
      if (!mat) return;

      const entity = viewer.entities.add({
        id: trailId,
        polyline: {
          positions: [
            Cesium.Cartesian3.fromDegrees(ra1, dec1, alt),
            Cesium.Cartesian3.fromDegrees(ra2, dec2, alt),
          ],
          width: 2,
          material: mat,
          clampToGround: false,
        },
        show: true,
      });

      requestRender();

      // Remove trail after 1.5 seconds
      setTimeout(() => {
        try {
          if (viewer && !viewer.isDestroyed()) {
            viewer.entities.removeById(trailId);
            requestRender();
          }
        } catch {}
      }, 1500);
    };

    trailTimerRef.current = setInterval(shootMeteor, 2500);
    requestRender();

    return () => {
      if (trailTimerRef.current) clearInterval(trailTimerRef.current);
    };
  }, [viewer, status, layers.constellations, requestRender]);

  // Cleanup radiant entities on unmount
  useEffect(() => {
    return () => {
      if (!viewer) return;
      viewer.entities.values.slice()
        .filter((e: any) => e.id?.startsWith("meteor-"))
        .forEach((e: any) => { try { viewer.entities.remove(e); } catch {} });
    };
  }, [viewer]);

  return null;
}
