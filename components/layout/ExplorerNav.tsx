"use client";

/**
 * components/layout/ExplorerNav.tsx
 *
 * Persistent secondary navigation bar for the Zenith Explorer.
 * Renders below the TopControlBar with 6 primary mode tabs,
 * a "All Features" discovery button, and a Ctrl+K search shortcut.
 * Active tab has an animated underline indicator.
 */

import React, { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe2,
  Radio,
  Satellite,
  Stars,
  AlertTriangle,
  Wind,
  LayoutGrid,
  Search,
  Zap,
  Flame,
  Telescope,
} from "lucide-react";
import type { ExplorerMode } from "./TopControlBar";

/* ─── Tab definitions (6 primary + discoverable rest) ────────────────────── */

interface NavTab {
  key: ExplorerMode;
  label: string;
  icon: React.ReactNode;
  color: string;
  activeColor: string;
  activeBg: string;
  description: string;
}

const PRIMARY_TABS: NavTab[] = [
  {
    key: "earth",
    label: "Earth Orbit",
    icon: <Globe2 className="h-3.5 w-3.5" />,
    color: "text-slate-400",
    activeColor: "text-blue-400",
    activeBg: "bg-blue-500/10",
    description: "3D Earth globe with live satellite orbits",
  },
  {
    key: "iss",
    label: "ISS Live",
    icon: <Radio className="h-3.5 w-3.5" />,
    color: "text-slate-400",
    activeColor: "text-cyan-400",
    activeBg: "bg-cyan-500/10",
    description: "Real-time ISS position, altitude & crew",
  },
  {
    key: "satellites",
    label: "Satellites",
    icon: <Satellite className="h-3.5 w-3.5" />,
    color: "text-slate-400",
    activeColor: "text-sky-400",
    activeBg: "bg-sky-500/10",
    description: "500+ active satellites by type",
  },
  {
    key: "planets",
    label: "Planets",
    icon: <Globe2 className="h-3.5 w-3.5" />,
    color: "text-slate-400",
    activeColor: "text-yellow-400",
    activeBg: "bg-yellow-500/10",
    description: "Live planetary positions in the solar system",
  },
  {
    key: "constellations",
    label: "Star Map",
    icon: <Stars className="h-3.5 w-3.5" />,
    color: "text-slate-400",
    activeColor: "text-purple-400",
    activeBg: "bg-purple-500/10",
    description: "88 constellations with star data",
  },
  {
    key: "asteroids",
    label: "Asteroids",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    color: "text-slate-400",
    activeColor: "text-red-400",
    activeBg: "bg-red-500/10",
    description: "Near-Earth asteroid watch & hazard alerts",
  },
];

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface ExplorerNavProps {
  activeMode: ExplorerMode;
  onModeChange: (mode: ExplorerMode) => void;
  onOpenSearch: () => void;
  onOpenFeatureDrawer: () => void;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function ExplorerNav({
  activeMode,
  onModeChange,
  onOpenSearch,
  onOpenFeatureDrawer,
}: ExplorerNavProps) {
  return (
    <div
      className="relative flex items-center gap-0.5 px-3 h-10 flex-shrink-0"
      style={{
        background: "rgba(4,5,13,0.88)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* ── Primary mode tabs ─────────────────────────────────────────── */}
      <div className="flex items-center gap-0.5 flex-1 min-w-0 overflow-x-auto no-scrollbar">
        {PRIMARY_TABS.map((tab) => {
          const isActive = activeMode === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onModeChange(tab.key)}
              title={tab.description}
              className={`
                group relative flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium
                transition-all duration-200 flex-shrink-0 whitespace-nowrap
                ${isActive
                  ? `${tab.activeColor} ${tab.activeBg}`
                  : `${tab.color} hover:text-slate-200 hover:bg-white/5`
                }
              `}
            >
              {tab.icon}
              <span className="hidden sm:block">{tab.label}</span>

              {/* Active underline indicator */}
              {isActive && (
                <motion.div
                  layoutId="explorer-nav-indicator"
                  className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                  style={{ background: "currentColor" }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ── Right actions ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-1.5 flex-shrink-0 pl-2 border-l border-white/6">
        {/* Search shortcut */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium
                     text-slate-400 border border-white/8 hover:text-slate-200 hover:border-white/16
                     hover:bg-white/5 transition-all duration-200 flex-shrink-0"
          title="Search celestial objects (Ctrl+K)"
        >
          <Search className="h-3 w-3" />
          <span className="hidden md:block">Search</span>
          <kbd className="hidden md:block text-[9px] px-1 py-0.5 rounded bg-white/8 text-slate-500 font-mono">⌘K</kbd>
        </button>

        {/* All Features button */}
        <button
          onClick={onOpenFeatureDrawer}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold
                     text-nebula-300 border border-nebula-500/30 bg-nebula-500/10
                     hover:bg-nebula-500/20 hover:border-nebula-400/50 transition-all duration-200 flex-shrink-0"
          title="Browse all 10 explorer features"
        >
          <LayoutGrid className="h-3 w-3" />
          <span className="hidden sm:block">All Features</span>
        </button>
      </div>
    </div>
  );
}
