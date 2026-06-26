"use client";

/**
 * components/explorer/CosmicRadar.tsx
 *
 * Floating radar HUD displaying a real-time azimuth/altitude sky plot
 * of all active orbital and planetary objects above the observer's horizon.
 * 
 * Features:
 *  - Geodetic ENU coordinate transformation (WGS-84 ellipsoid)
 *  - Azimuth/Elevation mapping (Zenith at center, Horizon at outer ring)
 *  - Scanning radar sweep animation
 *  - Interactive object dots: hover tooltip and click-to-center
 */

import React, { useEffect, useState, useMemo, useRef } from "react";
import { Radar, Compass, Orbit } from "lucide-react";

interface CosmicRadarProps {
  viewer: any; // Cesium.Viewer | null
  observerLat: number;
  observerLng: number;
  onFlyTo: (lat: number, lng: number, height: number, id?: string) => void;
}

interface RadarObject {
  id: string;
  name: string;
  type: "station" | "satellite" | "planet" | "other";
  azimuth: number;  // 0 - 360 deg
  elevation: number; // -90 to 90 deg
  x: number; // SVG center relative x
  y: number; // SVG center relative y
}

export function CosmicRadar({
  viewer,
  observerLat,
  observerLng,
  onFlyTo,
}: CosmicRadarProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [overheadObjects, setOverheadObjects] = useState<RadarObject[]>([]);
  const [tooltip, setTooltip] = useState<{ name: string; az: number; el: number; x: number; y: number } | null>(null);
  const sweepRef = useRef<SVGGElement>(null);

  // Azimuth rotation sweep animation
  useEffect(() => {
    let angle = 0;
    let animId: number;
    const rotateSweep = () => {
      if (sweepRef.current) {
        angle = (angle + 1.2) % 360;
        sweepRef.current.style.transform = `rotate(${angle}deg)`;
      }
      animId = requestAnimationFrame(rotateSweep);
    };
    rotateSweep();
    return () => cancelAnimationFrame(animId);
  }, []);

  // Update object positions periodically (every 500ms)
  useEffect(() => {
    if (!viewer) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const timerId = setInterval(() => {
      try {
        const time = viewer.clock.currentTime;
        
        // 1. Establish observer local ENU transform frame
        const latNum = parseFloat(observerLat as any);
        const lngNum = parseFloat(observerLng as any);
        if (isNaN(latNum) || isNaN(lngNum)) return;

        const observerCarto = Cesium.Cartographic.fromDegrees(lngNum, latNum, 0);
        if (!observerCarto) return;
        const observerCartesian = Cesium.Ellipsoid.WGS84.cartographicToCartesian(observerCarto);
        if (!observerCartesian) return;
        
        // Ensure Cartesian coordinates are valid before transformation
        if (isNaN(observerCartesian.x) || isNaN(observerCartesian.y) || isNaN(observerCartesian.z)) return;

        const enuMatrix = Cesium.Transforms.eastNorthUpToFixedFrame(observerCartesian);
        if (!enuMatrix) return;
        const invEnuMatrix = Cesium.Matrix4.inverse(enuMatrix, new Cesium.Matrix4());
        if (!invEnuMatrix) return;

        const radarObjects: RadarObject[] = [];

        // 2. Iterate and transform active entities
        viewer.entities.values.forEach((entity: any) => {
          if (!entity.position || !entity.show) return;

          const targetCartesian = entity.position.getValue(time);
          if (!targetCartesian) return;

          if (isNaN(targetCartesian.x) || isNaN(targetCartesian.y) || isNaN(targetCartesian.z)) return;

          // Compute relative vector in observer ENU frame
          const relativeVector = Cesium.Matrix4.multiplyByPointAsVector(
            invEnuMatrix,
            targetCartesian,
            new Cesium.Cartesian3()
          );

          if (!relativeVector || isNaN(relativeVector.x) || isNaN(relativeVector.y) || isNaN(relativeVector.z)) return;

          const slantDist = Cesium.Cartesian3.magnitude(relativeVector);
          if (isNaN(slantDist) || slantDist < 1000) return; // ignore if directly on top

          // Elevation: angle above horizontal plane (z axis is Up)
          const elevationRad = Math.asin(relativeVector.z / slantDist);
          if (isNaN(elevationRad)) return;
          const elevationDeg = Cesium.Math.toDegrees(elevationRad);
          if (isNaN(elevationDeg)) return;

          // Render objects above or slightly below horizon (-5 deg buffer for rising/setting)
          if (elevationDeg >= -5) {
            // Azimuth: angle clockwise from North (+Y axis in ENU)
            // East is +X, North is +Y
            let azimuthRad = Math.atan2(relativeVector.x, relativeVector.y);
            if (azimuthRad < 0) azimuthRad += Cesium.Math.TWO_PI;
            const azimuthDeg = Cesium.Math.toDegrees(azimuthRad);

            // Determine object coordinates on radar screen (Radius 70px)
            // Zenith (90 deg) is at center (0,0); Horizon (0 deg) is at edge (70px)
            const radarRadius = 66;
            const r = ((90 - elevationDeg) / 95) * radarRadius; // scaled slightly to horizon bounds

            // Map polar coordinates to SVG center grid (X: East +x, Y: North -y in screen space)
            const x = r * Math.sin(azimuthRad);
            const y = -r * Math.cos(azimuthRad);

            // Classify type based on prefix
            let type: RadarObject["type"] = "other";
            if (entity.id === "iss-marker") type = "station";
            else if (entity.id.startsWith("sat-")) type = "satellite";
            else if (entity.id.startsWith("planet-")) type = "planet";

            radarObjects.push({
              id: entity.id,
              name: entity.name || "Unknown Object",
              type,
              azimuth: azimuthDeg,
              elevation: elevationDeg,
              x: 80 + x, // translate to center of 160x160 SVG canvas
              y: 80 + y,
            });
          }
        });

        setOverheadObjects(radarObjects);
      } catch (err: any) {
        console.error("Radar ENU update failure:", err?.message || err, err?.stack || new Error().stack);
      }
    }, 500);

    return () => clearInterval(timerId);
  }, [viewer, observerLat, observerLng]);

  if (!viewer) return null;

  const handleObjectClick = (obj: RadarObject) => {
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    const entity = viewer.entities.getById(obj.id);
    if (entity) {
      viewer.selectedEntity = entity;
      // Fly to
      const time = viewer.clock.currentTime;
      const targetPos = entity.position?.getValue(time);
      if (targetPos) {
        const cartographic = Cesium.Cartographic.fromCartesian(targetPos);
        if (cartographic) {
          const lat = Cesium.Math.toDegrees(cartographic.latitude);
          const lng = Cesium.Math.toDegrees(cartographic.longitude);
          const alt = cartographic.height + 600000;
          onFlyTo(lat, lng, alt, obj.id);
        }
      }
    }
  };

  const getObjectColor = (type: RadarObject["type"]) => {
    switch (type) {
      case "station":   return "fill-cyan-400 stroke-cyan-200";
      case "satellite": return "fill-sky-400 stroke-sky-200";
      case "planet":    return "fill-amber-400 stroke-amber-200";
      default:          return "fill-purple-400 stroke-purple-200";
    }
  };

  return (
    <div className="absolute bottom-14 left-4 z-40 select-none">
      {/* Collapse button */}
      <button
        onClick={() => setIsOpen(v => !v)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950/85 border border-white/10 backdrop-blur-md rounded-lg text-[9px] font-mono tracking-widest text-slate-300 hover:text-white transition-all shadow-lg"
      >
        <Radar className={`h-3 w-3 text-purple-400 ${isOpen ? "animate-pulse" : ""}`} />
        COSMIC RADAR {isOpen ? "[MIN]" : "[EXPAND]"}
      </button>

      {isOpen && (
        <div className="mt-2 p-3 bg-slate-950/82 border border-white/10 backdrop-blur-xl rounded-xl shadow-2xl flex flex-col items-center w-[184px]">
          {/* Radar Screen Area */}
          <div className="relative w-[160px] height-[160px] rounded-full border border-purple-500/20 bg-void-950/90 overflow-hidden">
            <svg width="160" height="160" className="absolute inset-0">
              {/* Concentric rings */}
              <circle cx="80" cy="80" r="66" fill="none" stroke="#a78bfa" stroke-width="0.5" opacity="0.2" />
              <circle cx="80" cy="80" r="44" fill="none" stroke="#a78bfa" stroke-width="0.5" opacity="0.15" />
              <circle cx="80" cy="80" r="22" fill="none" stroke="#a78bfa" stroke-width="0.5" opacity="0.1" />
              
              {/* Cardinal crosshairs */}
              <line x1="80" y1="5" x2="80" y2="155" stroke="#a78bfa" stroke-width="0.5" opacity="0.2" />
              <line x1="5" y1="80" x2="155" y2="80" stroke="#a78bfa" stroke-width="0.5" opacity="0.2" />

              {/* Sweeping arm */}
              <g ref={sweepRef} style={{ transformOrigin: "80px 80px" }}>
                <path d="M 80,80 L 80,14 A 66,66 0 0,1 126.6,33.3 Z" fill="url(#sweep-grad)" opacity="0.3" />
              </g>

              {/* Defs for gradients */}
              <defs>
                <radialGradient id="sweep-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#c084fc" stop-opacity="1" />
                  <stop offset="100%" stop-color="#c084fc" stop-opacity="0" />
                </radialGradient>
              </defs>

              {/* Cardinal label markers */}
              <text x="80" y="11" font-size="7.5" font-family="monospace" fill="#c084fc" text-anchor="middle" font-weight="bold">N</text>
              <text x="80" y="157" font-size="7.5" font-family="monospace" fill="#c084fc" text-anchor="middle" font-weight="bold">S</text>
              <text x="154" y="83" font-size="7.5" font-family="monospace" fill="#c084fc" text-anchor="middle" font-weight="bold">E</text>
              <text x="6" y="83" font-size="7.5" font-family="monospace" fill="#c084fc" text-anchor="middle" font-weight="bold">W</text>

              {/* Render detected overhead object markers */}
              {overheadObjects.map((obj) => (
                <circle
                  key={obj.id}
                  cx={obj.x}
                  cy={obj.y}
                  r="3.5"
                  className={`cursor-pointer stroke-[1.2] transition-all hover:r-5 hover:stroke-[2] ${getObjectColor(obj.type)}`}
                  onClick={() => handleObjectClick(obj)}
                  onMouseEnter={(e) => {
                    setTooltip({
                      name: obj.name,
                      az: obj.azimuth,
                      el: obj.elevation,
                      x: obj.x,
                      y: obj.y,
                    });
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
              ))}
            </svg>

            {/* Radar Sweep Sweep Effect Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none border border-white/5 rounded-full" />
          </div>

          {/* Target List Summary */}
          <div className="w-full mt-2 pt-1.5 border-t border-white/5 text-[8.5px] font-mono text-slate-500 flex justify-between px-1">
            <span>DETECTIONS: {overheadObjects.length}</span>
            <span className="text-emerald-400 font-bold">SCANNING</span>
          </div>

          {/* Interactive target mini-tooltip */}
          {tooltip && (
            <div
              className="absolute z-50 bg-slate-950 border border-white/10 px-2 py-1.5 rounded-lg pointer-events-none text-[8.5px] font-mono text-slate-200 flex flex-col shadow-xl"
              style={{
                left: `${tooltip.x + 10}px`,
                top: `${tooltip.y + 10}px`,
                background: "rgba(3, 4, 12, 0.94)",
              }}
            >
              <span className="text-purple-400 font-bold border-b border-white/5 pb-0.5 mb-0.5 truncate max-w-[110px]">
                {tooltip.name}
              </span>
              <span>AZIMUTH: {Math.round(tooltip.az)}°</span>
              <span>ELEVATION: {Math.round(tooltip.el)}°</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
