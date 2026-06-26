"use client";

/**
 * components/layout/FeatureDrawer.tsx
 *
 * Full-height slide-in feature discovery drawer (right side).
 * Lists all 10+ Zenith Explorer modes with icons, descriptions,
 * and live data badges. One-click activates any mode on the globe.
 * Triggered by the "All Features" button in ExplorerNav.
 */

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Globe2,
  Radio,
  Satellite,
  Stars,
  AlertTriangle,
  Wind,
  Zap,
  Flame,
  Telescope,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import type { ExplorerMode } from "./TopControlBar";

/* ─── Feature catalogue ──────────────────────────────────────────────────── */

interface FeatureEntry {
  key: ExplorerMode;
  label: string;
  shortDesc: string;
  longDesc: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  badgeText?: string;
  badgeColor?: string;
  category: string;
}

const FEATURES: FeatureEntry[] = [
  /* Tracking */
  {
    key: "earth",
    label: "Earth Orbit View",
    shortDesc: "3D rotating globe",
    longDesc:
      "Interactive 3D Cesium globe with atmosphere, terrain, and all live data layers simultaneously.",
    icon: <Globe2 className="h-5 w-5" />,
    color: "text-blue-400",
    bgColor: "bg-blue-500/15",
    borderColor: "border-blue-500/25",
    badgeText: "BASE",
    badgeColor: "bg-blue-900/60 text-blue-300",
    category: "Tracking",
  },
  {
    key: "iss",
    label: "ISS Live Tracker",
    shortDesc: "International Space Station",
    longDesc:
      "Real-time ISS position, altitude (408 km avg), velocity (27,600 km/h), crew manifest, and next overhead pass from your location.",
    icon: <Radio className="h-5 w-5" />,
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/15",
    borderColor: "border-cyan-500/25",
    badgeText: "LIVE",
    badgeColor: "bg-emerald-900/60 text-emerald-300",
    category: "Tracking",
  },
  {
    key: "satellites",
    label: "Satellite Explorer",
    shortDesc: "500+ active satellites",
    longDesc:
      "Visualize active satellites categorized by type: Starlink comms, GPS navigation, GOES weather, Hubble science, Earth observation.",
    icon: <Satellite className="h-5 w-5" />,
    color: "text-sky-400",
    bgColor: "bg-sky-500/15",
    borderColor: "border-sky-500/25",
    badgeText: "500+",
    badgeColor: "bg-sky-900/60 text-sky-300",
    category: "Tracking",
  },
  /* Solar System */
  {
    key: "planets",
    label: "Planet Positions",
    shortDesc: "Live solar system view",
    longDesc:
      "Real-time positions of all 8 planets plus the Moon relative to Earth, updated with Astronomy Engine ephemeris data.",
    icon: <Globe2 className="h-5 w-5" />,
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/15",
    borderColor: "border-yellow-500/25",
    badgeText: "8 PLANETS",
    badgeColor: "bg-yellow-900/60 text-yellow-300",
    category: "Solar System",
  },
  {
    key: "constellations",
    label: "Star Map",
    shortDesc: "88 constellations",
    longDesc:
      "Full sky constellation overlay with spectral-class star billboards, mythology cards, and shimmer animations for bright stars.",
    icon: <Stars className="h-5 w-5" />,
    color: "text-purple-400",
    bgColor: "bg-purple-500/15",
    borderColor: "border-purple-500/25",
    badgeText: "88 CONST.",
    badgeColor: "bg-purple-900/60 text-purple-300",
    category: "Solar System",
  },
  /* Events */
  {
    key: "meteors",
    label: "Meteor Activity",
    shortDesc: "Shower calendar & rates",
    longDesc:
      "Live meteor shower data: active showers, peak dates, zenithal hourly rate (ZHR), radiant coordinates, and parent body info.",
    icon: <Flame className="h-5 w-5" />,
    color: "text-orange-400",
    bgColor: "bg-orange-500/15",
    borderColor: "border-orange-500/25",
    badgeText: "ACTIVE",
    badgeColor: "bg-orange-900/60 text-orange-300",
    category: "Events",
  },
  {
    key: "asteroids",
    label: "Asteroid Watch",
    shortDesc: "Near-Earth hazard alerts",
    longDesc:
      "NASA JPL close-approach data: asteroid name, size, velocity, miss distance, and hazard classification for the next 7 days.",
    icon: <AlertTriangle className="h-5 w-5" />,
    color: "text-red-400",
    bgColor: "bg-red-500/15",
    borderColor: "border-red-500/25",
    badgeText: "NASA DATA",
    badgeColor: "bg-red-900/60 text-red-300",
    category: "Events",
  },
  {
    key: "aurora",
    label: "Aurora Forecast",
    shortDesc: "Kp index & visibility zones",
    longDesc:
      "Space weather-driven aurora borealis/australis forecast: Kp index, solar wind speed, visibility latitude, and best viewing windows.",
    icon: <Wind className="h-5 w-5" />,
    color: "text-green-400",
    bgColor: "bg-green-500/15",
    borderColor: "border-green-500/25",
    badgeText: "NOAA",
    badgeColor: "bg-green-900/60 text-green-300",
    category: "Events",
  },
  /* Intelligence */
  {
    key: "space-weather",
    label: "Space Weather",
    shortDesc: "Solar activity monitor",
    longDesc:
      "Real-time solar flare alerts (X-ray flux), geomagnetic storm indices, sunspot numbers, and coronal mass ejection (CME) tracking.",
    icon: <Zap className="h-5 w-5" />,
    color: "text-amber-400",
    bgColor: "bg-amber-500/15",
    borderColor: "border-amber-500/25",
    badgeText: "SWPC",
    badgeColor: "bg-amber-900/60 text-amber-300",
    category: "Intelligence",
  },
  {
    key: "deep-space",
    label: "Deep Space Missions",
    shortDesc: "Active spacecraft beyond Earth",
    longDesc:
      "Track active deep space missions: Voyager 1 & 2, New Horizons, JWST, Artemis, and more — with live distance and signal delay.",
    icon: <Telescope className="h-5 w-5" />,
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/15",
    borderColor: "border-indigo-500/25",
    badgeText: "JPL",
    badgeColor: "bg-indigo-900/60 text-indigo-300",
    category: "Intelligence",
  },
];

const CATEGORIES = ["Tracking", "Solar System", "Events", "Intelligence"];

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface FeatureDrawerProps {
  open: boolean;
  activeMode: ExplorerMode;
  onClose: () => void;
  onModeChange: (mode: ExplorerMode) => void;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function FeatureDrawer({
  open,
  activeMode,
  onClose,
  onModeChange,
}: FeatureDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[80] bg-black/50"
            style={{ backdropFilter: "blur(2px)" }}
          />

          {/* Drawer panel */}
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            className="fixed right-0 top-0 bottom-0 z-[90] w-[420px] max-w-full flex flex-col"
            style={{
              background: "rgba(6, 8, 22, 0.97)",
              backdropFilter: "blur(20px)",
              borderLeft: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 flex-shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-nebula-400" />
                  <h2 className="text-sm font-bold text-white tracking-wide">
                    Explorer Features
                  </h2>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {FEATURES.length} live modules — click any to activate
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/8 transition-colors"
                aria-label="Close features drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Feature list */}
            <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-6">
              {CATEGORIES.map((cat) => {
                const items = FEATURES.filter((f) => f.category === cat);
                return (
                  <div key={cat}>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600 mb-2 px-1">
                      {cat}
                    </p>
                    <div className="space-y-1.5">
                      {items.map((feature) => {
                        const isActive = activeMode === feature.key;
                        return (
                          <button
                            key={feature.key}
                            onClick={() => {
                              onModeChange(feature.key);
                              onClose();
                            }}
                            className={`
                              w-full text-left flex items-start gap-3 p-3 rounded-xl border
                              transition-all duration-200 group
                              ${
                                isActive
                                  ? `${feature.bgColor} ${feature.borderColor} ${feature.color}`
                                  : "bg-white/3 border-white/6 text-slate-300 hover:bg-white/6 hover:border-white/12"
                              }
                            `}
                          >
                            {/* Icon */}
                            <div
                              className={`
                                p-2 rounded-lg flex-shrink-0 mt-0.5
                                ${isActive ? feature.bgColor : "bg-white/5 group-hover:bg-white/8"}
                              `}
                            >
                              <span className={isActive ? feature.color : "text-slate-400 group-hover:text-slate-200"}>
                                {feature.icon}
                              </span>
                            </div>

                            {/* Text */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[13px] font-semibold leading-tight">
                                  {feature.label}
                                </span>
                                {feature.badgeText && (
                                  <span
                                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                                      isActive
                                        ? feature.badgeColor
                                        : "bg-white/8 text-slate-500"
                                    }`}
                                  >
                                    {feature.badgeText}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                                {feature.longDesc}
                              </p>
                            </div>

                            {/* Arrow */}
                            <ChevronRight
                              className={`h-4 w-4 flex-shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 ${
                                isActive ? feature.color : "text-slate-600"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer hint */}
            <div className="px-5 py-3 border-t border-white/8 flex-shrink-0">
              <p className="text-[10px] text-slate-600 text-center">
                Press <kbd className="px-1 py-0.5 rounded bg-white/8 text-slate-500 font-mono text-[9px]">1</kbd>–
                <kbd className="px-1 py-0.5 rounded bg-white/8 text-slate-500 font-mono text-[9px]">9</kbd> to switch modes instantly •{" "}
                <kbd className="px-1 py-0.5 rounded bg-white/8 text-slate-500 font-mono text-[9px]">⌘K</kbd> to search
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
