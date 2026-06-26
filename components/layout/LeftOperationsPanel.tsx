"use client";

/**
 * components/layout/LeftOperationsPanel.tsx
 *
 * Scientific left sidebar containing layer controls and visibility toggles.
 * Mimics a NASA Systems monitor board.
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe2, Layers, Satellite, Radio, Stars,
  GitBranch, Flame, AlertTriangle, Zap, Wind,
  Telescope, Cloud, Map, Eye, EyeOff, ChevronLeft, ChevronRight,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

export interface LayerEntry {
  key: string;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  color: string;
  activeByDefault: boolean;
}

export interface LayerOpacityState {
  visible: boolean;
  opacity: number; // 0-100
}

export type FullLayerState = Record<string, LayerOpacityState>;

// ── Layer definitions ──────────────────────────────────────────────────────

export const LAYER_DEFINITIONS: LayerEntry[] = [
  { key: "earth",          label: "Earth",         sublabel: "Surface & Terrain",       icon: <Globe2 className="h-3.5 w-3.5"/>,       color: "text-blue-400",   activeByDefault: true },
  { key: "atmosphere",     label: "Atmosphere",    sublabel: "Glow & Haze",             icon: <Cloud className="h-3.5 w-3.5"/>,       color: "text-sky-400",    activeByDefault: true },
  { key: "clouds",         label: "Clouds",        sublabel: "Cloud Layer",             icon: <Cloud className="h-3.5 w-3.5"/>,       color: "text-slate-300",  activeByDefault: true },
  { key: "cityLights",     label: "City Lights",   sublabel: "Night Illumination",      icon: <Zap className="h-3.5 w-3.5"/>,         color: "text-yellow-400", activeByDefault: true },
  { key: "iss",            label: "ISS",           sublabel: "International Space Stn", icon: <Radio className="h-3.5 w-3.5"/>,        color: "text-cyan-400",   activeByDefault: true },
  { key: "satellites",     label: "Satellites",    sublabel: "Active Orbital Objects",  icon: <Satellite className="h-3.5 w-3.5"/>,   color: "text-sky-300",    activeByDefault: true },
  { key: "orbitPaths",     label: "Orbits",        sublabel: "Orbital Trajectories",    icon: <GitBranch className="h-3.5 w-3.5"/>,    color: "text-slate-400",  activeByDefault: false },
  { key: "planets",        label: "Planets",       sublabel: "Solar System Bodies",     icon: <Globe2 className="h-3.5 w-3.5"/>,       color: "text-yellow-400", activeByDefault: true },
  { key: "constellations", label: "Constellations",sublabel: "Star Patterns & Lines",   icon: <Stars className="h-3.5 w-3.5"/>,        color: "text-purple-400", activeByDefault: false },
  { key: "meteors",        label: "Meteors",       sublabel: "Active Shower Radiants",  icon: <Flame className="h-3.5 w-3.5"/>,        color: "text-orange-400", activeByDefault: false },
  { key: "asteroids",      label: "Asteroids",     sublabel: "Near-Earth Objects",      icon: <AlertTriangle className="h-3.5 w-3.5"/>,color: "text-red-400",    activeByDefault: false },
  { key: "deepSpace",      label: "Deep Space",    sublabel: "Mission Trajectories",    icon: <Telescope className="h-3.5 w-3.5"/>,   color: "text-indigo-400", activeByDefault: false },
  { key: "aurora",         label: "Aurora",        sublabel: "Geomagnetic Ovals",       icon: <Wind className="h-3.5 w-3.5"/>,         color: "text-green-400",  activeByDefault: false },
  { key: "spaceWeather",   label: "Space Weather", sublabel: "Solar Wind / Kp",         icon: <Map className="h-3.5 w-3.5"/>,          color: "text-amber-400",  activeByDefault: false },
];

export const DEFAULT_FULL_LAYER_STATE: FullLayerState = Object.fromEntries(
  LAYER_DEFINITIONS.map(l => [l.key, { visible: l.activeByDefault, opacity: 100 }])
);

// ── Props ──────────────────────────────────────────────────────────────────

interface LeftOperationsPanelProps {
  layerState: FullLayerState;
  onChange: (key: string, value: LayerOpacityState) => void;
}

// ── Component ──────────────────────────────────────────────────────────────

export function LeftOperationsPanel({ layerState, onChange }: LeftOperationsPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeGroup, setActiveGroup] = useState<"core" | "objects" | "phenomena">("core");

  const groups = {
    core:     ["earth", "atmosphere", "clouds", "cityLights"],
    objects:  ["iss", "satellites", "orbitPaths", "planets"],
    phenomena:["constellations", "meteors", "asteroids", "deepSpace", "aurora", "spaceWeather"],
  } as const;

  const groupLabels: Record<string, string> = {
    core: "Core",
    objects: "Objects",
    phenomena: "Phenomena",
  };

  const displayedLayers = LAYER_DEFINITIONS.filter(l => (groups[activeGroup] as readonly string[]).includes(l.key));

  return (
    <div
      className="fixed left-0 z-50 flex flex-col"
      style={{ top: "92px", bottom: 0 }}
    >
      {/* Toggle button */}
      <button
        onClick={() => setCollapsed(v => !v)}
        className="absolute -right-5 top-8 z-10 flex items-center justify-center h-8 w-5
                   bg-slate-900 border border-white/10 border-l-0 rounded-r-md
                   text-slate-500 hover:text-slate-200 transition-colors"
        title={collapsed ? "Expand layers" : "Collapse layers"}
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 168, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden h-full"
          >
            <div
              className="w-[168px] h-full flex flex-col"
              style={{
                background: "rgba(4,5,16,0.92)",
                backdropFilter: "blur(16px)",
                borderRight: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              {/* Header */}
              <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/6 flex-shrink-0">
                <Layers className="h-3.5 w-3.5 text-purple-400" />
                <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-300">
                  Layers
                </span>
              </div>

              {/* Group tabs */}
              <div className="flex border-b border-white/6 flex-shrink-0">
                {(["core", "objects", "phenomena"] as const).map(g => (
                  <button
                    key={g}
                    onClick={() => setActiveGroup(g)}
                    className={`flex-1 text-[9px] uppercase tracking-wider py-1.5 transition-colors ${
                      activeGroup === g
                        ? "text-purple-400 border-b border-purple-500"
                        : "text-slate-600 hover:text-slate-300"
                    }`}
                  >
                    {groupLabels[g]}
                  </button>
                ))}
              </div>

              {/* Layer list */}
              <div className="flex-1 overflow-y-auto py-1.5 space-y-0.5 px-1.5">
                {displayedLayers.map(layer => (
                  <LayerRow
                    key={layer.key}
                    layer={layer}
                    state={layerState[layer.key] ?? { visible: layer.activeByDefault, opacity: 100 }}
                    onChange={(val) => onChange(layer.key, val)}
                  />
                ))}
              </div>

              {/* Footer stats */}
              <div className="border-t border-white/6 px-3 py-2 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-slate-600 font-mono">ACTIVE</span>
                  <span className="text-[9px] font-mono font-bold text-green-400">
                    {Object.values(layerState).filter(s => s.visible).length}/{LAYER_DEFINITIONS.length}
                  </span>
                </div>
                <div className="mt-1 h-0.5 rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-green-400 transition-all duration-500"
                    style={{
                      width: `${(Object.values(layerState).filter(s => s.visible).length / LAYER_DEFINITIONS.length) * 100}%`
                    }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Layer Row ──────────────────────────────────────────────────────────────

interface LayerRowProps {
  layer: LayerEntry;
  state: LayerOpacityState;
  onChange: (val: LayerOpacityState) => void;
}

function LayerRow({ layer, state, onChange }: LayerRowProps) {
  const [expanded, setExpanded] = useState(false);
  const { visible, opacity } = state;

  return (
    <div className={`rounded-lg border transition-all duration-150 ${
      visible
        ? "border-white/10 bg-white/5"
        : "border-transparent hover:bg-white/3"
    }`}>
      <button
        onClick={() => onChange({ ...state, visible: !visible })}
        onContextMenu={(e) => { e.preventDefault(); setExpanded(v => !v); }}
        className="w-full flex items-center gap-2 px-2 py-1.5 text-left"
      >
        {/* Active indicator */}
        <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 transition-colors ${visible ? "bg-current " + layer.color : "bg-slate-700"}`} />

        {/* Icon + label */}
        <span className={`flex-shrink-0 ${visible ? layer.color : "text-slate-600"}`}>
          {layer.icon}
        </span>
        <div className="flex-1 min-w-0 text-left">
          <p className={`text-[10px] font-semibold leading-none truncate ${visible ? "text-slate-100" : "text-slate-600"}`}>
            {layer.label}
          </p>
          <p className="text-[8px] text-slate-600 mt-0.5 truncate leading-none">{layer.sublabel}</p>
        </div>

        {/* Eye icon */}
        <span className={`flex-shrink-0 ${visible ? "text-slate-400" : "text-slate-700"}`}>
          {visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
        </span>
      </button>

      {/* Opacity slider (long press / right click) */}
      <AnimatePresence>
        {expanded && visible && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-2 pb-2 flex items-center gap-2">
              <span className="text-[8px] text-slate-600 font-mono w-8">{opacity}%</span>
              <input
                type="range"
                min={10}
                max={100}
                value={opacity}
                onChange={e => onChange({ ...state, opacity: Number(e.target.value) })}
                className="flex-1 h-1 accent-current"
                style={{ accentColor: "currentColor" }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
