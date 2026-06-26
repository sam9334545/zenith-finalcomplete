"use client";

/**
 * features/globe/CameraController.tsx — Zenith V2.0
 *
 * Floating bottom-center HUD with 5 cinematic camera modes.
 * Uses Cesium flyTo for smooth interpolated transitions.
 */

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe2, Radio, Stars, Telescope, Network, Orbit } from "lucide-react";
import { useGlobe } from "./GlobeProvider";

/* ─── Mode config ────────────────────────────────────────────────────────── */

export type CameraMode =
  | "earth-orbit"
  | "iss-follow"
  | "constellation"
  | "solar-system"
  | "satellite-network";

interface ModeConfig {
  id:       CameraMode;
  label:    string;
  sublabel: string;
  icon:     React.ReactNode;
  color:    string;
}

const MODES: ModeConfig[] = [
  {
    id:       "earth-orbit",
    label:    "Earth Orbit",
    sublabel: "Auto-rotate",
    icon:     <Globe2 className="h-4 w-4" />,
    color:    "#3b82f6",
  },
  {
    id:       "iss-follow",
    label:    "ISS Follow",
    sublabel: "Low orbit",
    icon:     <Radio className="h-4 w-4" />,
    color:    "#34d399",
  },
  {
    id:       "satellite-network",
    label:    "Sat Network",
    sublabel: "LEO view",
    icon:     <Network className="h-4 w-4" />,
    color:    "#38bdf8",
  },
  {
    id:       "constellation",
    label:    "Star Field",
    sublabel: "Deep sky",
    icon:     <Stars className="h-4 w-4" />,
    color:    "#a78bfa",
  },
  {
    id:       "solar-system",
    label:    "Solar View",
    sublabel: "System wide",
    icon:     <Orbit className="h-4 w-4" />,
    color:    "#f59e0b",
  },
];

/* ─── Component ──────────────────────────────────────────────────────────── */

interface CameraControllerProps {
  issLat?: number;
  issLng?: number;
  activeMode: CameraMode;
  onModeChange: (mode: CameraMode) => void;
}

export function CameraController({
  issLat,
  issLng,
  activeMode,
  onModeChange,
}: CameraControllerProps) {
  const { viewer, flyTo, startOrbit, stopOrbit, isOrbiting } = useGlobe();
  const [isExpanded, setIsExpanded]   = useState(false);
  const [tooltip, setTooltip]         = useState<string | null>(null);

  const activateMode = useCallback(
    async (mode: CameraMode) => {
      if (!viewer) return;
      onModeChange(mode);

      const Cesium = (window as any).Cesium;
      if (!Cesium) return;

      switch (mode) {
        case "earth-orbit":
          /* Fly to overview then start orbiting */
          stopOrbit();
          viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(60, 20, 22_000_000),
            orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
            duration: 3.0,
            complete: () => startOrbit(),
          });
          break;

        case "iss-follow":
          /* Fly to ISS position at ~1000 km above it */
          stopOrbit();
          if (issLat !== undefined && issLng !== undefined) {
            flyTo(issLat, issLng, 1_200_000);
          } else {
            flyTo(20, 80, 1_200_000);
          }
          break;

        case "satellite-network":
          /* Pull back to LEO overview altitude ~2000 km */
          stopOrbit();
          viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(0, 0, 3_500_000),
            orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
            duration: 3.0,
          });
          break;

        case "constellation":
          /* Pull back far to see full star sphere */
          stopOrbit();
          viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(0, 0, 80_000_000),
            orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
            duration: 3.5,
          });
          break;

        case "solar-system":
          /* Pull to near-max distance */
          stopOrbit();
          viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(0, 30, 60_000_000),
            orientation: { heading: 0, pitch: -Math.PI / 3, roll: 0 },
            duration: 4.0,
          });
          break;
      }
    },
    [viewer, flyTo, startOrbit, stopOrbit, issLat, issLng, onModeChange]
  );

  const activeConfig = MODES.find((m) => m.id === activeMode)!;

  return (
    <div className="flex flex-col items-center gap-2">

      {/* Mode label */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center"
          >
            <span
              className="text-[10px] font-mono font-bold uppercase tracking-[0.2em]"
              style={{ color: activeConfig.color }}
            >
              {activeConfig.label}
            </span>
            <span className="text-[9px] font-mono text-stardust-600 mt-0.5">
              {activeConfig.sublabel}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pill button strip */}
      <motion.div
        layout
        className="flex items-center gap-1 px-2 py-1.5 rounded-full"
        style={{
          background: "rgba(3, 4, 14, 0.88)",
          border: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          boxShadow: "0 4px 30px rgba(0,0,0,0.5)",
        }}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => {
          setIsExpanded(false);
          setTooltip(null);
        }}
      >
        {MODES.map((mode) => {
          const isActive = activeMode === mode.id;
          return (
            <motion.button
              key={mode.id}
              onClick={() => activateMode(mode.id)}
              onMouseEnter={() => setTooltip(mode.label)}
              onMouseLeave={() => setTooltip(null)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="relative flex items-center justify-center rounded-full transition-all duration-200"
              style={{
                width: isExpanded ? 40 : 32,
                height: isExpanded ? 40 : 32,
                background: isActive
                  ? `${mode.color}20`
                  : "transparent",
                border: isActive
                  ? `1px solid ${mode.color}50`
                  : "1px solid transparent",
                color: isActive ? mode.color : "rgba(148,163,184,0.5)",
                boxShadow: isActive
                  ? `0 0 12px ${mode.color}30`
                  : "none",
              }}
              title={mode.label}
            >
              {mode.icon}

              {/* Active dot */}
              {isActive && (
                <motion.span
                  layoutId="camera-active-dot"
                  className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-0.5 w-3 rounded-full"
                  style={{ background: mode.color, boxShadow: `0 0 6px ${mode.color}` }}
                />
              )}
            </motion.button>
          );
        })}

        {/* Divider */}
        <div className="h-5 w-px mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />

        {/* Orbit toggle */}
        <motion.button
          onClick={() => (isOrbiting ? stopOrbit() : startOrbit())}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center justify-center rounded-full transition-all duration-200"
          style={{
            width: isExpanded ? 40 : 32,
            height: isExpanded ? 40 : 32,
            background: isOrbiting
              ? "rgba(245,158,11,0.15)"
              : "transparent",
            border: isOrbiting
              ? "1px solid rgba(245,158,11,0.4)"
              : "1px solid transparent",
            color: isOrbiting
              ? "#f59e0b"
              : "rgba(148,163,184,0.4)",
          }}
          title={isOrbiting ? "Stop auto-orbit" : "Start auto-orbit"}
        >
          <Telescope className="h-4 w-4" />
        </motion.button>
      </motion.div>

      {/* Tooltip */}
      <AnimatePresence>
        {tooltip && !isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -top-7 px-2 py-1 rounded text-[10px] font-mono
                       text-stardust-300 pointer-events-none"
            style={{ background: "rgba(3,4,14,0.9)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            {tooltip}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
