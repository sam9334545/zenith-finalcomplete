"use client";

/**
 * features/globe/PlanetInfoCard.tsx — Zenith V2.0
 *
 * Immersive click card for planet information on the Cesium globe.
 * Floats near the clicked planet entity, tracking its screen coordinates.
 */

import React from "react";
import { motion } from "framer-motion";
import { X, Navigation, Compass, Eye, ShieldAlert } from "lucide-react";
import type { Planet } from "@/services/planet.service";

interface PlanetInfoCardProps {
  planet: Planet;
  position: { x: number; y: number } | null;
  onClose: () => void;
  onFlyTo: (lat: number, lng: number, height?: number) => void;
}

export function PlanetInfoCard({
  planet,
  position,
  onClose,
  onFlyTo,
}: PlanetInfoCardProps) {
  if (!position) return null;

  const distKm = (planet.distanceAu * 149597870.7).toLocaleString("en-US", {
    maximumFractionDigits: 0,
  });

  const formattedRiseTime = new Date(planet.riseTime).toLocaleTimeString([], {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="fixed z-50 pointer-events-auto flex flex-col w-[260px] rounded-xl overflow-hidden"
      style={{
        left: position.x + 20,
        top: position.y - 120,
        background: "rgba(4, 5, 16, 0.92)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: `1px solid ${planet.color}40`,
        boxShadow: `0 8px 32px rgba(0, 0, 0, 0.5), 0 0 16px ${planet.color}15`,
      }}
    >
      {/* Glow highlight header line */}
      <div className="h-[2px] w-full" style={{ background: planet.color }} />

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{
              background: planet.color,
              boxShadow: `0 0 8px ${planet.color}`,
            }}
          />
          <h3 className="font-display font-bold text-sm tracking-wider uppercase text-white">
            {planet.name}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-stardust-600 hover:text-white transition-colors duration-150"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Body Data Grid */}
      <div className="grid grid-cols-2 gap-3 p-4">
        <div className="flex flex-col">
          <span className="text-[9px] font-mono uppercase text-stardust-500 tracking-wider">
            Distance (AU)
          </span>
          <span className="text-[11px] font-mono font-semibold text-stardust-200">
            {planet.distanceAu.toFixed(4)} AU
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] font-mono uppercase text-stardust-500 tracking-wider">
            Distance (KM)
          </span>
          <span className="text-[11px] font-mono font-semibold text-stardust-200 truncate">
            {distKm} km
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] font-mono uppercase text-stardust-500 tracking-wider">
            Magnitude
          </span>
          <span className="text-[11px] font-mono font-semibold text-stardust-200">
            {planet.magnitude.toFixed(2)}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] font-mono uppercase text-stardust-500 tracking-wider">
            Rise Time
          </span>
          <span className="text-[11px] font-mono font-semibold text-cyan-400">
            {formattedRiseTime}
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] font-mono uppercase text-stardust-500 tracking-wider">
            RA / DEC coords
          </span>
          <span className="text-[10px] font-mono text-stardust-300">
            {planet.longitude.toFixed(1)}° / {planet.latitude.toFixed(1)}°
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] font-mono uppercase text-stardust-500 tracking-wider">
            Direction
          </span>
          <span className="text-[11px] font-mono font-semibold text-emerald-400 flex items-center gap-1">
            <Compass className="h-3 w-3" /> {planet.direction}
          </span>
        </div>
      </div>

      {/* Fly To Button */}
      <button
        onClick={() => onFlyTo(planet.latitude, planet.longitude, 80000000)}
        className="flex items-center justify-center gap-2 w-full py-2.5 bg-white/5 hover:bg-white/10
                   border-t border-white/5 text-xs font-mono font-bold tracking-wider uppercase
                   transition-all duration-200 group"
        style={{ color: planet.color }}
      >
        <Navigation className="h-3.5 w-3.5 rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
        Fly to Planet
      </button>
    </motion.div>
  );
}
