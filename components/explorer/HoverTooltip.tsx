"use client";

/**
 * components/explorer/HoverTooltip.tsx
 *
 * Glassmorphism hover card that appears 150ms after hovering over any
 * Cesium entity. Positioned at the cursor and shows a minimal summary.
 */

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import type { PickedEntity } from "@/hooks/useEntityPicker";

// Derive object type and icon from entity ID prefix
function classifyEntity(entity: PickedEntity): {
  type: string;
  icon: string;
  color: string;
  stat: string;
} {
  const id = entity.id;
  const raw = entity.raw;

  if (id === "iss-marker") {
    return { type: "Space Station", icon: "🛸", color: "#22d3ee", stat: `Alt: ${raw?.description?.match(/Alt: (\d+) km/)?.[1] ?? "408"} km` };
  }
  if (id.startsWith("sat-")) {
    const name = entity.name;
    if (name.includes("GPS") || name.includes("NAVSTAR")) return { type: "Navigation", icon: "🧭", color: "#4ade80", stat: "GPS Constellation" };
    if (name.includes("NOAA") || name.includes("METEO") || name.includes("WEATHER")) return { type: "Weather", icon: "🌤", color: "#38bdf8", stat: "Weather Monitoring" };
    if (name.includes("STARLINK") || name.includes("IRIDIUM") || name.includes("INTELSAT")) return { type: "Communication", icon: "📡", color: "#fbbf24", stat: "Comms Satellite" };
    return { type: "Satellite", icon: "🛰", color: "#a78bfa", stat: "Orbital Object" };
  }
  if (id.startsWith("planet-")) {
    const name = entity.name;
    return { type: "Planet", icon: "🪐", color: "#fcd34d", stat: name };
  }
  if (id.startsWith("constellation-label-")) {
    return { type: "Constellation", icon: "✦", color: "#c084fc", stat: "Click for mythology" };
  }
  if (id.startsWith("constellation-star-")) {
    return { type: "Star", icon: "★", color: "#fef3c7", stat: entity.name };
  }
  if (id.startsWith("meteor-radiant-")) {
    return { type: "Meteor Shower", icon: "☄", color: "#fb923c", stat: "Radiant Point" };
  }
  if (id.startsWith("asteroid-")) {
    return { type: "Asteroid (NEO)", icon: "🪨", color: "#f87171", stat: "Near-Earth Object" };
  }
  if (id.startsWith("ds-")) {
    return { type: "Deep Space Mission", icon: "🚀", color: "#818cf8", stat: entity.name };
  }
  if (id.startsWith("aurora-")) {
    return { type: "Aurora Oval", icon: "🌌", color: "#34d399", stat: "Geomagnetic Activity" };
  }
  return { type: "Object", icon: "●", color: "#94a3b8", stat: entity.name };
}

interface HoverTooltipProps {
  entity: PickedEntity | null;
  mouseX: number;
  mouseY: number;
}

export function HoverTooltip({ entity, mouseX, mouseY }: HoverTooltipProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return null;

  // Offset tooltip so it doesn't overlap cursor
  const tooltipX = mouseX + 16;
  const tooltipY = mouseY - 10;

  const info = entity ? classifyEntity(entity) : null;

  return createPortal(
    <AnimatePresence>
      {entity && info && (
        <motion.div
          key={entity.id}
          initial={{ opacity: 0, scale: 0.92, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 2 }}
          transition={{ duration: 0.12 }}
          className="fixed z-[9999] pointer-events-none select-none"
          style={{ left: tooltipX, top: tooltipY }}
        >
          <div
            className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl shadow-2xl"
            style={{
              background: "rgba(6,8,20,0.88)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: `1px solid ${info.color}40`,
              boxShadow: `0 0 20px ${info.color}18, 0 4px 24px rgba(0,0,0,0.6)`,
              minWidth: 160,
              maxWidth: 220,
            }}
          >
            {/* Icon */}
            <span className="text-lg leading-none flex-shrink-0 mt-0.5">{info.icon}</span>

            {/* Content */}
            <div className="flex flex-col min-w-0">
              <p
                className="text-xs font-bold truncate leading-snug"
                style={{ color: info.color }}
              >
                {entity.name || info.type}
              </p>
              <p className="text-[9px] uppercase tracking-widest text-slate-500 font-mono mt-0.5">
                {info.type}
              </p>
              <p className="text-[10px] text-slate-400 mt-1 leading-snug">{info.stat}</p>
              <p className="text-[8px] text-slate-600 mt-1">Click for details</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
