"use client";

/**
 * components/explorer/QuickLaunchHub.tsx
 *
 * Floating pill-shaped toolbar anchored at the bottom-center of the globe.
 * Shows the 6 most important modes with icon buttons, keyboard shortcuts (1–6),
 * and a glow ring on the active mode. Collapses to a single button on mobile.
 */

import React, { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe2, Radio, Satellite, Stars, AlertTriangle, Wind } from "lucide-react";
import type { ExplorerMode } from "@/components/layout/TopControlBar";

/* ─── Hub items ───────────────────────────────────────────────────────────── */

interface HubItem {
  key: ExplorerMode;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  shortcut: string; // keyboard key
  color: string;
  glowColor: string;
  ringColor: string;
}

const HUB_ITEMS: HubItem[] = [
  {
    key: "earth",
    label: "Earth Orbit",
    shortLabel: "Earth",
    icon: <Globe2 className="h-4 w-4" />,
    shortcut: "1",
    color: "text-blue-400",
    glowColor: "rgba(59,130,246,0.35)",
    ringColor: "border-blue-400/60",
  },
  {
    key: "iss",
    label: "ISS Live",
    shortLabel: "ISS",
    icon: <Radio className="h-4 w-4" />,
    shortcut: "2",
    color: "text-cyan-400",
    glowColor: "rgba(34,211,238,0.35)",
    ringColor: "border-cyan-400/60",
  },
  {
    key: "satellites",
    label: "Satellites",
    shortLabel: "Sats",
    icon: <Satellite className="h-4 w-4" />,
    shortcut: "3",
    color: "text-sky-400",
    glowColor: "rgba(56,189,248,0.35)",
    ringColor: "border-sky-400/60",
  },
  {
    key: "planets",
    label: "Planets",
    shortLabel: "Planets",
    icon: <Globe2 className="h-4 w-4" />,
    shortcut: "4",
    color: "text-yellow-400",
    glowColor: "rgba(250,204,21,0.35)",
    ringColor: "border-yellow-400/60",
  },
  {
    key: "constellations",
    label: "Star Map",
    shortLabel: "Stars",
    icon: <Stars className="h-4 w-4" />,
    shortcut: "5",
    color: "text-purple-400",
    glowColor: "rgba(192,132,252,0.35)",
    ringColor: "border-purple-400/60",
  },
  {
    key: "aurora",
    label: "Aurora",
    shortLabel: "Aurora",
    icon: <Wind className="h-4 w-4" />,
    shortcut: "6",
    color: "text-green-400",
    glowColor: "rgba(74,222,128,0.35)",
    ringColor: "border-green-400/60",
  },
];

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface QuickLaunchHubProps {
  activeMode: ExplorerMode;
  onModeChange: (mode: ExplorerMode) => void;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function QuickLaunchHub({ activeMode, onModeChange }: QuickLaunchHubProps) {
  // Keyboard shortcuts 1–6
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't fire when user is typing in an input/textarea
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;

      const idx = parseInt(e.key, 10);
      if (idx >= 1 && idx <= HUB_ITEMS.length) {
        const item = HUB_ITEMS[idx - 1];
        if (item) {
          onModeChange(item.key);
        }
      }
    },
    [onModeChange]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5, type: "spring", stiffness: 280, damping: 24 }}
      className="pointer-events-auto"
    >
      {/* Pill container */}
      <div
        className="flex items-center gap-1 px-2 py-1.5 rounded-full"
        style={{
          background: "rgba(6,8,22,0.88)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.10)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)",
        }}
      >
        {HUB_ITEMS.map((item, i) => {
          const isActive = activeMode === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onModeChange(item.key)}
              title={`${item.label} [${item.shortcut}]`}
              className={`
                group relative flex flex-col items-center justify-center
                rounded-full transition-all duration-200
                w-10 h-10 sm:w-12 sm:h-12
                ${isActive ? item.color : "text-slate-500 hover:text-slate-200"}
              `}
              style={
                isActive
                  ? {
                      background: `radial-gradient(circle, ${item.glowColor} 0%, transparent 70%)`,
                      border: `1.5px solid`,
                      borderColor: item.glowColor,
                    }
                  : {
                      background: "transparent",
                      border: "1.5px solid transparent",
                    }
              }
            >
              {/* Active glow pulse */}
              {isActive && (
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${item.glowColor} 0%, transparent 70%)`,
                  }}
                  animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.2, 0.6] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                />
              )}

              <span className="relative z-10">{item.icon}</span>

              {/* Label (visible on hover + active, desktop only) */}
              <span
                className={`
                  hidden sm:block text-[8px] font-medium leading-none mt-0.5 relative z-10
                  transition-colors duration-200
                  ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-70"}
                `}
              >
                {item.shortLabel}
              </span>

              {/* Keyboard shortcut badge */}
              <span
                className={`
                  absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full
                  flex items-center justify-center
                  text-[7px] font-bold font-mono
                  transition-opacity duration-200
                  ${isActive
                    ? "bg-white/15 text-white opacity-100"
                    : "bg-white/8 text-slate-600 opacity-0 group-hover:opacity-100"
                  }
                `}
              >
                {item.shortcut}
              </span>
            </button>
          );
        })}

        {/* Divider */}
        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Asteroid quick-access (not in main 6) */}
        <button
          onClick={() => onModeChange("asteroids")}
          title="Asteroid Watch [7]"
          className={`
            group relative flex flex-col items-center justify-center rounded-full
            transition-all duration-200 w-10 h-10 sm:w-12 sm:h-12
            ${activeMode === "asteroids" ? "text-red-400" : "text-slate-500 hover:text-red-400"}
          `}
          style={
            activeMode === "asteroids"
              ? { background: "rgba(239,68,68,0.12)", border: "1.5px solid rgba(239,68,68,0.4)" }
              : { background: "transparent", border: "1.5px solid transparent" }
          }
        >
          <AlertTriangle className="h-4 w-4" />
          <span className="hidden sm:block text-[8px] font-medium leading-none mt-0.5 opacity-0 group-hover:opacity-70 transition-opacity">
            NEO
          </span>
          <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full flex items-center justify-center text-[7px] font-bold font-mono bg-white/8 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
            7
          </span>
        </button>
      </div>
    </motion.div>
  );
}
