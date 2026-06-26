"use client";

/**
 * components/layout/SidePanel.tsx — Zenith V2.0 Mission Control Redesign
 *
 * Vertical icon rail (52px) + sliding content panel (380px).
 * Collapsed: icon rail only with tooltips.
 * Expanded: panel slides out to the left of the rail.
 * Glassmorphism surface, floating over the globe.
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Radio,
  Satellite,
  Globe2,
  CalendarClock,
  Zap,
  Moon,
  AlertTriangle,
  Sparkles,
  Navigation,
  Telescope,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────────────── */

export type PanelTab =
  | "score"
  | "space-weather"
  | "moon"
  | "iss"
  | "satellites"
  | "planets"
  | "asteroids"
  | "meteors"
  | "deep-space"
  | "observatories"
  | "events";

interface TabConfig {
  key:      PanelTab;
  label:    string;
  sublabel: string;
  icon:     React.ReactNode;
  color:    string;
  hex:      string;
}

const TABS: TabConfig[] = [
  { key: "score",          label: "Score",       sublabel: "Zenith Index",    icon: <Activity className="h-4.5 w-4.5" />,      color: "nebula",  hex: "#8b5cf6" },
  { key: "space-weather",  label: "Helio",       sublabel: "Space Weather",   icon: <Zap className="h-4.5 w-4.5" />,           color: "flare",   hex: "#f59e0b" },
  { key: "moon",           label: "Moon",        sublabel: "Lunar Phase",     icon: <Moon className="h-4.5 w-4.5" />,          color: "corona",  hex: "#fbbf24" },
  { key: "iss",            label: "ISS",         sublabel: "Live Track",      icon: <Radio className="h-4.5 w-4.5" />,         color: "aurora",  hex: "#34d399" },
  { key: "satellites",     label: "Satellites",  sublabel: "LEO Objects",     icon: <Satellite className="h-4.5 w-4.5" />,     color: "pulsar",  hex: "#38bdf8" },
  { key: "planets",        label: "Planets",     sublabel: "Visibility",      icon: <Globe2 className="h-4.5 w-4.5" />,        color: "corona",  hex: "#fbbf24" },
  { key: "asteroids",      label: "NEOs",        sublabel: "Approach Data",   icon: <AlertTriangle className="h-4.5 w-4.5" />, color: "flare",   hex: "#ef4444" },
  { key: "meteors",        label: "Meteors",     sublabel: "Showers",         icon: <Sparkles className="h-4.5 w-4.5" />,      color: "pulsar",  hex: "#a78bfa" },
  { key: "deep-space",     label: "Deep Space",  sublabel: "Probe Status",    icon: <Navigation className="h-4.5 w-4.5" />,    color: "aurora",  hex: "#06b6d4" },
  { key: "observatories",  label: "Scopes",      sublabel: "Observatories",   icon: <Telescope className="h-4.5 w-4.5" />,     color: "nebula",  hex: "#8b5cf6" },
  { key: "events",         label: "Events",      sublabel: "Cosmic Calendar", icon: <CalendarClock className="h-4.5 w-4.5" />, color: "flare",   hex: "#f59e0b" },
];

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface SidePanelProps {
  isOpen:       boolean;
  activeTab?:   PanelTab;
  onTabChange?: (tab: PanelTab) => void;
  onClose?:     () => void;
  children?:    React.ReactNode;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function SidePanel({
  isOpen,
  activeTab = "score",
  onTabChange,
  onClose,
  children,
}: SidePanelProps) {
  const [localTab,  setLocalTab]  = useState<PanelTab>(activeTab);
  const [hoveredTab, setHoveredTab] = useState<PanelTab | null>(null);

  const currentTab = onTabChange ? activeTab : localTab;

  const handleTabClick = (tab: PanelTab) => {
    setLocalTab(tab);
    onTabChange?.(tab);
    /* If panel is closed, open it on tab click */
    if (!isOpen) onClose?.();
  };

  const activeConfig = TABS.find((t) => t.key === currentTab)!;
  const RAIL_W = 52;
  const PANEL_W = 380;

  return (
    <>
      {/* ── Icon Rail (always visible) ────────────────────────────────── */}
      <motion.div
        className="fixed top-12 bottom-0 right-0 z-30 flex flex-col
                   hidden md:flex"
        style={{
          width: RAIL_W,
          background: "rgba(3, 4, 14, 0.92)",
          borderLeft: "1px solid rgba(255,255,255,0.06)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
        {/* Collapse toggle at top of rail */}
        <button
          onClick={onClose}
          className="flex-shrink-0 flex items-center justify-center h-10 w-full
                     text-stardust-600 hover:text-stardust-300 hover:bg-white/5
                     transition-colors duration-150 border-b border-white/5"
          title={isOpen ? "Collapse panel" : "Expand panel"}
        >
          {isOpen ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Tab icons */}
        <div className="flex-1 flex flex-col overflow-y-auto scrollbar-none py-1"
          style={{ scrollbarWidth: "none" }}>
          {TABS.map((tab) => {
            const isActive = currentTab === tab.key;
            const isHover  = hoveredTab === tab.key;
            return (
              <div key={tab.key} className="relative group">
                <button
                  onClick={() => handleTabClick(tab.key)}
                  onMouseEnter={() => setHoveredTab(tab.key)}
                  onMouseLeave={() => setHoveredTab(null)}
                  className="flex flex-col items-center justify-center w-full py-3
                             transition-all duration-150 relative"
                  style={{
                    color:      isActive ? tab.hex : "rgba(100,110,140,0.7)",
                    background: isActive ? `${tab.hex}10` : "transparent",
                  }}
                >
                  {/* Active left border indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-r"
                      style={{
                        background:  tab.hex,
                        boxShadow:   `0 0 8px ${tab.hex}`,
                      }}
                    />
                  )}

                  <span style={{ filter: isActive ? `drop-shadow(0 0 6px ${tab.hex})` : "none" }}>
                    {tab.icon}
                  </span>
                  <span
                    className="text-[8px] font-mono font-bold uppercase tracking-wider mt-1"
                    style={{ letterSpacing: "0.05em" }}
                  >
                    {tab.label}
                  </span>
                </button>

                {/* Hover tooltip */}
                <AnimatePresence>
                  {isHover && !isOpen && (
                    <motion.div
                      initial={{ opacity: 0, x: 4 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full
                                 px-2.5 py-1.5 rounded-lg z-50 pointer-events-none"
                      style={{
                        background: "rgba(3,4,14,0.95)",
                        border: `1px solid ${tab.hex}30`,
                        boxShadow: `0 0 12px ${tab.hex}20`,
                        whiteSpace: "nowrap",
                      }}
                    >
                      <p className="text-[11px] font-medium" style={{ color: tab.hex }}>
                        {tab.label}
                      </p>
                      <p className="text-[9px] text-stardust-600 font-mono">
                        {tab.sublabel}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* UTC clock at bottom of rail */}
        <PanelRailClock />
      </motion.div>

      {/* ── Sliding content panel ─────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            key="mission-control-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed top-12 bottom-0 z-20 hidden md:flex flex-col"
            style={{
              right:  RAIL_W,
              width:  PANEL_W,
              background: "rgba(4, 5, 16, 0.90)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              borderLeft: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            {/* Panel header */}
            <div
              className="flex-shrink-0 px-4 pt-4 pb-3 border-b"
              style={{ borderColor: "rgba(255,255,255,0.05)" }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="p-1.5 rounded-lg"
                  style={{
                    background: `${activeConfig.hex}15`,
                    color:      activeConfig.hex,
                    boxShadow:  `0 0 8px ${activeConfig.hex}20`,
                  }}
                >
                  {activeConfig.icon}
                </div>
                <div>
                  <p
                    className="text-sm font-display font-semibold"
                    style={{ color: activeConfig.hex }}
                  >
                    {activeConfig.label}
                  </p>
                  <p className="text-[9px] font-mono text-stardust-600 uppercase tracking-wider">
                    {activeConfig.sublabel}
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-aurora-500 animate-pulse" />
                  <span className="text-[9px] font-mono text-stardust-700">Live</span>
                </div>
              </div>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 min-h-0 zenith-scrollable">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: "easeInOut" }}
                  className="p-4"
                >
                  {children ?? <PanelPlaceholder tab={currentTab} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

/* ─── Rail Clock ─────────────────────────────────────────────────────────── */

function PanelRailClock() {
  const [time, setTime] = useState("");
  const [isUtc, setIsUtc] = useState(true);

  React.useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(isUtc ? now.toISOString().slice(11, 19) : now.toLocaleTimeString("en-US", { hour12: false }));
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [isUtc]);

  return (
    <div
      onClick={() => setIsUtc(!isUtc)}
      className="flex-shrink-0 flex flex-col items-center py-3 border-t cursor-pointer hover:bg-white/5 transition-colors"
      title="Click to toggle UTC / Local Time"
    >
      <span className="text-[8px] text-stardust-700 font-mono uppercase tracking-wider">
        {isUtc ? "UTC" : "LCL"}
      </span>
      <span className="text-[10px] font-mono text-stardust-500 tabular-nums font-bold">
        {time}
      </span>
    </div>
  );
}

/* ─── Panel Placeholder ──────────────────────────────────────────────────── */

function PanelPlaceholder({ tab }: { tab: PanelTab }) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-16 rounded-xl zenith-skeleton"
          style={{ opacity: 1 - i * 0.18 }}
        />
      ))}
    </div>
  );
}
