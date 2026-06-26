"use client";

/**
 * features/globe/GlobeLayerManager.tsx
 *
 * Manages which Cesium layers are active and provides a UI toggle bar.
 * State lives in the globe Zustand store; this component is the bridge
 * between the UI toggles and Cesium visibility flags.
 *
 * Layers: ISS | Satellites | Planets | Constellations | Orbit Paths
 */

import React, { useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Viewer } from "cesium";
import {
  Satellite,
  Globe2,
  Stars,
  Radio,
  GitBranch,
  Layers,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────────────── */

export type LayerKey =
  | "iss"
  | "satellites"
  | "planets"
  | "constellations"
  | "orbitPaths";

export interface LayerState {
  iss:            boolean;
  satellites:     boolean;
  planets:        boolean;
  constellations: boolean;
  orbitPaths:     boolean;
}

export const DEFAULT_LAYER_STATE: LayerState = {
  iss:            true,
  satellites:     true,
  planets:        true,
  constellations: false,
  orbitPaths:     false,
};

interface LayerConfig {
  key:      LayerKey;
  label:    string;
  icon:     React.ReactNode;
  color:    string;
  shortcut: string;
}

const LAYERS: LayerConfig[] = [
  {
    key:      "iss",
    label:    "ISS",
    icon:     <Radio className="h-3.5 w-3.5" />,
    color:    "text-aurora-400",
    shortcut: "I",
  },
  {
    key:      "satellites",
    label:    "Satellites",
    icon:     <Satellite className="h-3.5 w-3.5" />,
    color:    "text-pulsar-300",
    shortcut: "S",
  },
  {
    key:      "planets",
    label:    "Planets",
    icon:     <Globe2 className="h-3.5 w-3.5" />,
    color:    "text-corona-300",
    shortcut: "P",
  },
  {
    key:      "constellations",
    label:    "Constellations",
    icon:     <Stars className="h-3.5 w-3.5" />,
    color:    "text-nebula-300",
    shortcut: "C",
  },
  {
    key:      "orbitPaths",
    label:    "Orbits",
    icon:     <GitBranch className="h-3.5 w-3.5" />,
    color:    "text-stardust-300",
    shortcut: "O",
  },
];

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface GlobeLayerManagerProps {
  viewer:   Viewer | null;
  layers:   LayerState;
  onChange: (key: LayerKey, value: boolean) => void;
  /** Show as vertical sidebar strip (desktop) or horizontal bar (mobile) */
  orientation?: "vertical" | "horizontal";
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function GlobeLayerManager({
  viewer,
  layers,
  onChange,
  orientation = "vertical",
}: GlobeLayerManagerProps) {
  const [expanded, setExpanded] = React.useState(true);

  const handleToggle = useCallback(
    (key: LayerKey) => {
      const next = !layers[key];
      onChange(key, next);

      /* Future: when Cesium layer objects exist, toggle visibility here.
         e.g. viewer?.entities.getById(`layer-${key}`)?.show = next; */
    },
    [layers, onChange]
  );

  /* Keyboard shortcuts (only when no input is focused) */
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      )
        return;

      const layer = LAYERS.find(
        (l) => l.shortcut.toLowerCase() === e.key.toLowerCase()
      );
      if (layer) handleToggle(layer.key);
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleToggle]);

  if (orientation === "horizontal") {
    return (
      <div className="flex items-center gap-1 p-1 zenith-glass rounded-lg border border-white/8">
        {LAYERS.map((layer) => (
          <LayerToggleButton
            key={layer.key}
            layer={layer}
            active={layers[layer.key]}
            onToggle={handleToggle}
            compact
          />
        ))}
      </div>
    );
  }

  return (
    <div className="zenith-glass rounded-xl border border-white/8 overflow-hidden w-[168px]">
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center justify-between w-full px-3 py-2.5
                   text-stardust-300 hover:text-stardust-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-nebula-400" />
          <span className="text-xs font-semibold uppercase tracking-widest">
            Layers
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="h-3 w-3 text-stardust-500" />
        ) : (
          <ChevronDown className="h-3 w-3 text-stardust-500" />
        )}
      </button>

      {/* Divider */}
      <div className="h-px bg-white/6 mx-3" />

      {/* Toggle list */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-0.5 p-2">
              {LAYERS.map((layer) => (
                <LayerToggleButton
                  key={layer.key}
                  layer={layer}
                  active={layers[layer.key]}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Layer Toggle Button ────────────────────────────────────────────────── */

interface LayerToggleButtonProps {
  layer:    LayerConfig;
  active:   boolean;
  onToggle: (key: LayerKey) => void;
  compact?: boolean;
}

function LayerToggleButton({
  layer,
  active,
  onToggle,
  compact = false,
}: LayerToggleButtonProps) {
  if (compact) {
    return (
      <button
        onClick={() => onToggle(layer.key)}
        title={`${layer.label} (${layer.shortcut})`}
        className={`flex items-center justify-center h-7 w-7 rounded-md transition-all duration-150
          ${
            active
              ? `${layer.color} bg-white/10 shadow-inner`
              : "text-stardust-600 hover:text-stardust-300 hover:bg-white/5"
          }`}
      >
        {layer.icon}
      </button>
    );
  }

  return (
    <button
      onClick={() => onToggle(layer.key)}
      className={`flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg
        text-left text-xs font-medium transition-all duration-150
        ${
          active
            ? `${layer.color} bg-white/8 border border-white/10`
            : "text-stardust-500 hover:text-stardust-200 hover:bg-white/5 border border-transparent"
        }`}
    >
      {/* Active indicator dot */}
      <span
        className={`h-1.5 w-1.5 rounded-full flex-shrink-0 transition-colors duration-150
          ${active ? "bg-current" : "bg-stardust-700"}`}
      />
      <span className="flex items-center gap-1.5">
        <span className={active ? "opacity-100" : "opacity-50"}>
          {layer.icon}
        </span>
        {layer.label}
      </span>
      <kbd
        className="ml-auto text-[9px] font-mono text-stardust-700 border border-stardust-800
                   rounded px-1 py-0.5 leading-none"
      >
        {layer.shortcut}
      </kbd>
    </button>
  );
}
