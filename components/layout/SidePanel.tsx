"use client";

/**
 * components/layout/SidePanel.tsx
 *
 * Fixed right-side panel for desktop.
 * - Slides in/out with Framer Motion
 * - Tab navigation: Score | ISS | Satellites | Planets | Events
 * - Glass surface with top-edge highlight
 * - Internally scrollable content area
 */

import React, { useState, useMemo } from "react";
import { useSimulationClock } from "@/contexts/SimulationClockContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Activity,
  Radio,
  Satellite,
  Globe2,
  CalendarClock,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────────────── */

export type PanelTab =
  | "score"
  | "iss"
  | "satellites"
  | "planets"
  | "events";

interface TabConfig {
  key:   PanelTab;
  label: string;
  icon:  React.ReactNode;
  color: string;
}

const TABS: TabConfig[] = [
  { key: "score",      label: "Score",      icon: <Activity className="h-3.5 w-3.5" />,    color: "nebula" },
  { key: "iss",        label: "ISS",        icon: <Radio className="h-3.5 w-3.5" />,        color: "aurora" },
  { key: "satellites", label: "Sats",       icon: <Satellite className="h-3.5 w-3.5" />,   color: "pulsar" },
  { key: "planets",    label: "Planets",    icon: <Globe2 className="h-3.5 w-3.5" />,      color: "corona" },
  { key: "events",     label: "Events",     icon: <CalendarClock className="h-3.5 w-3.5" />, color: "flare" },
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
  const [localTab, setLocalTab] = useState<PanelTab>(activeTab);

  const handleTabChange = (tab: PanelTab) => {
    setLocalTab(tab);
    onTabChange?.(tab);
  };

  const currentTab = onTabChange ? activeTab : localTab;

  return (
    <>
      {/* ── Collapse/expand toggle (always visible) ───────────────────── */}
      <button
        onClick={onClose}
        className="hidden md:flex fixed right-0 top-1/2 -translate-y-1/2 z-panel
                   items-center justify-center h-8 w-5
                   bg-void-800 border border-white/10 border-r-0 rounded-l-md
                   text-stardust-500 hover:text-stardust-200 hover:bg-void-700
                   transition-colors duration-150"
        title={isOpen ? "Collapse panel" : "Expand panel"}
        style={{
          right: isOpen ? "var(--panel-width, 380px)" : "0",
          transition: "right 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {isOpen ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </button>

      {/* ── Panel ─────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            key="side-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-14 bottom-0 z-panel hidden md:flex
                       flex-col"
            style={{ width: "var(--panel-width, 380px)" }}
          >
            {/* Glass surface */}
            <div
              className="flex flex-col h-full zenith-panel-border"
              style={{
                background: "rgba(6, 8, 20, 0.92)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
              }}
            >
              {/* ── Tab bar ───────────────────────────────────────────── */}
              <nav className="flex-shrink-0 flex border-b border-white/6">
                {TABS.map((tab) => (
                  <PanelTabButton
                    key={tab.key}
                    tab={tab}
                    isActive={currentTab === tab.key}
                    onClick={() => handleTabChange(tab.key)}
                  />
                ))}
              </nav>

              {/* ── Scrollable content ────────────────────────────────── */}
              <div className="flex-1 min-h-0 zenith-scrollable">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTab}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: "easeInOut" }}
                    className="p-4 h-full"
                  >
                    {children ?? <PanelPlaceholder tab={currentTab} />}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* ── Footer: last updated ──────────────────────────────── */}
              <PanelFooter />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

/* ─── Tab Button ─────────────────────────────────────────────────────────── */

const TAB_ACTIVE_COLORS: Record<string, string> = {
  nebula: "text-nebula-300 border-nebula-500",
  aurora: "text-aurora-300 border-aurora-500",
  pulsar: "text-pulsar-300 border-pulsar-500",
  corona: "text-corona-300 border-corona-500",
  flare:  "text-flare-300  border-flare-500",
};

interface PanelTabButtonProps {
  tab:      TabConfig;
  isActive: boolean;
  onClick:  () => void;
}

function PanelTabButton({ tab, isActive, onClick }: PanelTabButtonProps) {
  const activeClass = TAB_ACTIVE_COLORS[tab.color] ?? "text-stardust-200 border-stardust-500";

  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center gap-1 pt-3 pb-2.5
        text-[10px] font-medium uppercase tracking-wider
        border-b-2 transition-all duration-150 relative
        ${isActive
          ? `${activeClass} bg-white/4`
          : "text-stardust-600 border-transparent hover:text-stardust-400 hover:bg-white/2"
        }`}
    >
      <span className={isActive ? "" : "opacity-60"}>{tab.icon}</span>
      {tab.label}
    </button>
  );
}

/* ─── Panel Placeholder ──────────────────────────────────────────────────── */

function PanelPlaceholder({ tab }: { tab: PanelTab }) {
  const labels: Record<PanelTab, string> = {
    score:      "Zenith Score loading…",
    iss:        "ISS tracker loading…",
    satellites: "Satellite data loading…",
    planets:    "Planet positions loading…",
    events:     "Event feed loading…",
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Skeleton rows */}
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="h-16 rounded-xl zenith-skeleton"
          style={{ opacity: 1 - i * 0.15 }}
        />
      ))}
      <p className="text-center text-xs text-stardust-600 mt-2">
        {labels[tab]}
      </p>
    </div>
  );
}

/* ─── Panel Footer ───────────────────────────────────────────────────────── */

function PanelFooter() {
  const { simulatedMs, multiplier } = useSimulationClock();
  const now = useMemo(() => new Date(simulatedMs), [simulatedMs]);

  return (
    <div className="flex-shrink-0 flex items-center justify-between
                    px-4 py-2 border-t border-white/6">
      <span className="text-[10px] font-mono text-stardust-700">
        UTC {now ? now.toISOString().slice(11, 19) : "--:--:--"}
      </span>
      <div className="flex items-center gap-1.5">
        <span className="h-1 w-1 rounded-full bg-aurora-500 animate-pulse" />
        <span className="text-[10px] text-stardust-700">
          {multiplier === 1 ? "Real-time" : `${multiplier}x Sim`}
        </span>
      </div>
    </div>
  );
}
