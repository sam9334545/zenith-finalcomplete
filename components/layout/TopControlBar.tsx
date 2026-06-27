"use client";

/**
 * components/layout/TopControlBar.tsx
 *
 * NASA Mission Control-style top bar for the Zenith Explorer.
 * Contains:
 *  - Zenith logo + UTC clock
 *  - 10-mode switcher (horizontal scrollable)
 *  - Global search
 *  - Time simulation speed controls
 *  - Live / Demo indicator
 *  - Data health status badges
 */

import React, { useState, useEffect, useMemo } from "react";
import { useSimulationClock } from "@/contexts/SimulationClockContext";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe2,
  Radio,
  Satellite,
  Stars,
  Telescope,
  Flame,
  AlertTriangle,
  Zap,
  Wind,
  Search,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Settings,
  Clock,
  Volume2,
  VolumeX,
  Home,
} from "lucide-react";
import { useAudio } from "@/hooks/useAudio";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Link from "next/link";

const isClerkEnabled = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

// ── Types ──────────────────────────────────────────────────────────────────

export type ExplorerMode =
  | "earth"
  | "iss"
  | "satellites"
  | "planets"
  | "constellations"
  | "meteors"
  | "asteroids"
  | "deep-space"
  | "space-weather"
  | "aurora";

interface ModeConfig {
  key: ExplorerMode;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
  shortcut: string;
}

const MODES: ModeConfig[] = [
  { key: "earth",          label: "Earth Orbit",        shortLabel: "Earth",       icon: <Globe2 className="h-3.5 w-3.5"/>,         color: "text-blue-400",    bgColor: "bg-blue-500/10",    borderColor: "border-blue-500/40",    description: "Interactive 3D Earth globe with atmosphere, terrain, and all data layers",                              shortcut: "1" },
  { key: "iss",            label: "ISS Tracking",       shortLabel: "ISS",         icon: <Radio className="h-3.5 w-3.5"/>,          color: "text-cyan-400",    bgColor: "bg-cyan-500/10",    borderColor: "border-cyan-500/40",    description: "Real-time ISS position, altitude (408 km), velocity, crew manifest & next pass",                        shortcut: "2" },
  { key: "satellites",     label: "Satellites",         shortLabel: "Satellites",  icon: <Satellite className="h-3.5 w-3.5"/>,     color: "text-sky-300",     bgColor: "bg-sky-500/10",     borderColor: "border-sky-500/40",     description: "500+ active satellites: Starlink, GPS, GOES weather, Hubble science, EO",                              shortcut: "3" },
  { key: "planets",        label: "Planets",            shortLabel: "Planets",     icon: <Globe2 className="h-3.5 w-3.5"/>,         color: "text-yellow-400",  bgColor: "bg-yellow-500/10",  borderColor: "border-yellow-500/40",  description: "Live positions of all 8 planets and the Moon, powered by Astronomy Engine",                            shortcut: "4" },
  { key: "constellations", label: "Star Map",           shortLabel: "Stars",       icon: <Stars className="h-3.5 w-3.5"/>,          color: "text-purple-400",  bgColor: "bg-purple-500/10",  borderColor: "border-purple-500/40",  description: "88 constellations with spectral-class stars, mythology cards, and shimmer",                            shortcut: "5" },
  { key: "meteors",        label: "Meteor Activity",    shortLabel: "Meteors",     icon: <Flame className="h-3.5 w-3.5"/>,          color: "text-orange-400",  bgColor: "bg-orange-500/10",  borderColor: "border-orange-500/40",  description: "Active meteor showers: peak dates, ZHR rates, radiant coordinates",                                    shortcut: "6" },
  { key: "asteroids",      label: "Asteroid Watch",     shortLabel: "Asteroids",   icon: <AlertTriangle className="h-3.5 w-3.5"/>,  color: "text-red-400",     bgColor: "bg-red-500/10",     borderColor: "border-red-500/40",     description: "NASA JPL close-approach data: size, velocity, miss distance, hazard rating",                           shortcut: "7" },
  { key: "deep-space",     label: "Deep Space",         shortLabel: "Deep Space",  icon: <Telescope className="h-3.5 w-3.5"/>,     color: "text-indigo-400",  bgColor: "bg-indigo-500/10",  borderColor: "border-indigo-500/40",  description: "Track Voyager, JWST, New Horizons & other active deep space missions",                                 shortcut: "8" },
  { key: "space-weather",  label: "Space Weather",      shortLabel: "S.Weather",   icon: <Zap className="h-3.5 w-3.5"/>,            color: "text-amber-400",   bgColor: "bg-amber-500/10",   borderColor: "border-amber-500/40",   description: "Solar flares, CME alerts, geomagnetic storm indices, X-ray flux monitor",                              shortcut: "9" },
  { key: "aurora",         label: "Aurora Forecast",    shortLabel: "Aurora",      icon: <Wind className="h-3.5 w-3.5"/>,           color: "text-green-400",   bgColor: "bg-green-500/10",   borderColor: "border-green-500/40",   description: "Kp index, solar wind speed, aurora visibility zones, best viewing windows",                            shortcut: "0" },
];

// ── Props ──────────────────────────────────────────────────────────────────

interface TopControlBarProps {
  activeMode: ExplorerMode;
  onModeChange: (mode: ExplorerMode) => void;
  isLive: boolean;
  onToggleLive?: () => void;
  locationName?: string;
  onOpenLocationPicker?: () => void;
  onOpenSettings?: () => void;
  onSearch?: (query: string) => void;
  onOpenSearch?: () => void;
}

// ── Component ──────────────────────────────────────────────────────────────

export function TopControlBar({
  activeMode,
  onModeChange,
  isLive,
  onToggleLive,
  locationName: customLocationName,
  onOpenLocationPicker,
  onOpenSettings,
  onSearch,
  onOpenSearch,
}: TopControlBarProps) {
  const { locationName: contextLocationName } = useObserverLocation();
  const locationName = customLocationName ?? contextLocationName;
  const {
    simulatedMs,
    multiplier,
  } = useSimulationClock();
  
  const { isMuted, toggleMute, playHover, playSwitch } = useAudio();
  const [modeScrollIdx, setModeScrollIdx] = useState(0);
  // Suppress UTC clock during SSR to prevent hydration mismatches.
  // The clock is invisible until the component has mounted on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  // UTC clock
  const utcTime = useMemo(() => {
    const date = new Date(simulatedMs);
    const h = date.getUTCHours().toString().padStart(2, "0");
    const m = date.getUTCMinutes().toString().padStart(2, "0");
    const s = date.getUTCSeconds().toString().padStart(2, "0");
    return `${h}:${m}:${s}`;
  }, [simulatedMs]);



  const VISIBLE_MODES = 6; // how many mode buttons to show at once
  const maxScroll = Math.max(0, MODES.length - VISIBLE_MODES);

  return (
    <header
      className="fixed top-0 inset-x-0 z-[100] flex items-center gap-2 px-3 h-[52px]"
      style={{
        background: "linear-gradient(180deg, rgba(3,4,15,0.98) 0%, rgba(3,4,15,0.82) 100%)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* ── Logo + UTC Clock ──────────────────────────────────────────── */}
      <div className="flex items-center gap-2.5 flex-shrink-0">
        <ZenithLogo />
        <div className="hidden sm:flex flex-col items-start leading-none">
          <span className="text-[9px] font-mono text-slate-600 uppercase tracking-widest">UTC</span>
          {/* Only render the live clock after hydration to avoid SSR mismatch */}
          {mounted ? (
            <span className="text-xs font-mono font-semibold text-cyan-400 tabular-nums">{utcTime}</span>
          ) : (
            <span className="text-xs font-mono font-semibold text-cyan-400/40 tabular-nums">--:--:--</span>
          )}
        </div>
        <div className="h-5 w-px bg-white/8 mx-1 hidden sm:block" />
      </div>

      {/* ── Mode Switcher ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 flex-1 min-w-0 overflow-hidden">
        {modeScrollIdx > 0 && (
          <button
            onClick={() => setModeScrollIdx(i => Math.max(0, i - 1))}
            className="flex-shrink-0 h-7 w-5 flex items-center justify-center text-slate-500 hover:text-slate-200 transition-colors"
          >
            <ChevronLeft className="h-3 w-3" />
          </button>
        )}

        <div className="flex items-center gap-1 overflow-hidden">
          {MODES.slice(modeScrollIdx, modeScrollIdx + VISIBLE_MODES).map((mode) => (
            <ModeButton
              key={mode.key}
              mode={mode}
              isActive={activeMode === mode.key}
              onClick={() => { onModeChange(mode.key); playSwitch(); }}
              playHover={playHover}
            />
          ))}
        </div>

        {modeScrollIdx < maxScroll && (
          <button
            onClick={() => setModeScrollIdx(i => Math.min(maxScroll, i + 1))}
            className="flex-shrink-0 h-7 w-5 flex items-center justify-center text-slate-500 hover:text-slate-200 transition-colors"
          >
            <ChevronRight className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* ── Search ─────────────────────────────────────────────────── */}
      <button
        onClick={onOpenSearch}
        className="flex-shrink-0 flex items-center gap-1.5 h-7 w-28 rounded-lg border border-white/8 bg-white/3 hover:border-white/15 hover:bg-white/5 transition-all px-2"
        title="Search objects (Ctrl+K)"
      >
        <Search className="h-3 w-3 text-slate-500 flex-shrink-0" />
        <span className="text-[11px] text-slate-600">Search…</span>
        <kbd className="ml-auto text-[9px] text-slate-700 border border-slate-800 rounded px-1 font-mono hidden lg:block">^K</kbd>
      </button>

      {/* ── Sim Speed Badge ──────────────────────────────────────────── */}
      <div className="hidden md:flex items-center gap-1.5 px-2.5 h-7 rounded-md bg-white/4 border border-white/8 text-[10px] font-semibold tracking-wider text-slate-400 flex-shrink-0 select-none">
        <Clock className="h-3.5 w-3.5 text-cyan-400" />
        <span>SIM SPEED:</span>
        <span className="text-cyan-300 font-bold font-mono">{multiplier}x</span>
      </div>

      {/* ── Location ─────────────────────────────────────────────────── */}
      <button
        onClick={onOpenLocationPicker}
        className="hidden lg:flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-white/8 bg-white/3 text-[11px] text-slate-400 hover:text-slate-100 hover:border-white/15 transition-all flex-shrink-0"
      >
        <MapPin className="h-3 w-3 text-purple-400" />
        <span className="truncate max-w-[100px]">{locationName}</span>
      </button>

      {/* ── Live / Status ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={onToggleLive}
          className={`flex items-center gap-1.5 h-7 px-2 rounded-md border text-[10px] font-semibold uppercase tracking-wider transition-all ${
            isLive
              ? "border-green-500/40 bg-green-500/10 text-green-400"
              : "border-slate-700 bg-white/3 text-slate-500"
          }`}
        >
          <span className={`relative flex h-1.5 w-1.5`}>
            {isLive && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            )}
            <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isLive ? "bg-green-400" : "bg-slate-700"}`} />
          </span>
          {isLive ? "Live" : "Demo"}
        </button>

        <div className="hidden sm:flex items-center gap-1">
          <StatusDot label="ISS" color="cyan" />
          <StatusDot label="SAT" color="sky" />
          <StatusDot label="NEO" color="amber" />
        </div>

        <div className="h-4 w-px bg-white/8 mx-0.5" />

        <button
          onClick={toggleMute}
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-all mr-0.5"
          title={isMuted ? "Unmute Audio" : "Mute Audio"}
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-red-400" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
          )}
        </button>

        <button
          onClick={onOpenSettings}
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-all"
          title="Settings"
        >
          <Settings className="h-3.5 w-3.5" />
        </button>

        <Link
          href="/"
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-all"
          title="Return to Homepage"
        >
          <Home className="h-3.5 w-3.5" />
        </Link>

        {isClerkEnabled && (
          <>
            <div className="h-4 w-px bg-white/8 mx-0.5" />
            <div className="flex items-center ml-0.5">
              <SignedIn>
                <UserButton 
                  afterSignOutUrl="/"
                  appearance={{
                    elements: {
                      avatarBox: "h-[22px] w-[22px] rounded-full border border-cyan-500/30 hover:border-cyan-400 transition-colors",
                    }
                  }}
                />
              </SignedIn>
              <SignedOut>
                <Link
                  href="/sign-in"
                  className="h-7 px-2.5 flex items-center rounded-md border border-cyan-500/20 bg-cyan-950/10 text-[9px] font-bold uppercase tracking-wider text-cyan-400 hover:text-white hover:bg-cyan-600 hover:border-cyan-600 transition-all duration-200"
                >
                  Sign In
                </Link>
              </SignedOut>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

// ── Mode Button ────────────────────────────────────────────────────────────

interface ModeButtonProps {
  mode: ModeConfig;
  isActive: boolean;
  onClick: () => void;
  playHover: () => void;
}

function ModeButton({ mode, isActive, onClick, playHover }: ModeButtonProps) {
  const [showTooltip, setShowTooltip] = React.useState(false);
  return (
    <div className="relative" onMouseEnter={() => { setShowTooltip(true); playHover(); }} onMouseLeave={() => setShowTooltip(false)}>
      <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className={`relative flex items-center gap-1 h-7 px-2 rounded-md text-[10px] font-semibold uppercase tracking-wider border transition-all duration-150 flex-shrink-0
          ${isActive
            ? `${mode.color} ${mode.bgColor} ${mode.borderColor}`
            : "text-slate-600 border-transparent hover:text-slate-300 hover:bg-white/4"
          }`}
      >
        {mode.icon}
        <span className="hidden sm:inline">{mode.shortLabel}</span>
        {/* Shortcut badge */}
        <span className={`hidden lg:flex absolute -top-1.5 -right-1 h-3 w-3 items-center justify-center rounded-full text-[6px] font-bold font-mono transition-opacity ${
          isActive ? "bg-white/20 text-white opacity-100" : "bg-white/8 text-slate-600 opacity-0 group-hover:opacity-100"
        }`}>
          {mode.shortcut}
        </span>
        {isActive && (
          <motion.div
            layoutId="mode-underline"
            className="absolute bottom-0 inset-x-0 h-0.5 rounded-full bg-current"
          />
        )}
      </motion.button>

      {/* Rich hover tooltip */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 z-[150] w-52 pointer-events-none"
          >
            <div
              className="rounded-lg p-2.5"
              style={{
                background: "rgba(8,10,28,0.97)",
                backdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.10)",
                boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`text-[11px] font-bold ${mode.color}`}>{mode.label}</span>
                <kbd className="text-[8px] px-1 py-0.5 rounded bg-white/8 text-slate-500 font-mono border border-white/6">{mode.shortcut}</kbd>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">{mode.description}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Status Dot ─────────────────────────────────────────────────────────────

function StatusDot({ label, color }: { label: string; color: string }) {
  const colorMap: Record<string, string> = {
    cyan: "bg-cyan-400",
    sky: "bg-sky-400",
    amber: "bg-amber-400",
    green: "bg-green-400",
    red: "bg-red-400",
  };
  return (
    <div className="flex items-center gap-0.5">
      <span className={`h-1 w-1 rounded-full ${colorMap[color] ?? "bg-slate-400"} animate-pulse`} />
      <span className="text-[8px] font-mono text-slate-600">{label}</span>
    </div>
  );
}

// ── Zenith Logo ────────────────────────────────────────────────────────────

function ZenithLogo() {
  return (
    <Link href="/" className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
      <div className="relative flex items-center justify-center h-7 w-7">
        <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 w-7">
          <circle cx="14" cy="14" r="12" stroke="rgba(109,40,217,0.5)" strokeWidth="1" strokeDasharray="6 3"/>
          <circle cx="14" cy="14" r="8" stroke="rgba(56,189,248,0.6)" strokeWidth="1"/>
          <circle cx="14" cy="14" r="4" fill="#6d28d9"/>
          <circle cx="14" cy="2" r="1.5" fill="#38bdf8"/>
        </svg>
      </div>
      <span className="text-sm font-bold tracking-[0.12em] uppercase text-slate-100" style={{ fontFamily: "var(--font-display, sans-serif)" }}>
        Zenith
      </span>
    </Link>
  );
}
