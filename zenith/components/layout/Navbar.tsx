"use client";

/**
 * components/layout/Navbar.tsx — Zenith V2.0
 *
 * Premium cinematic navbar:
 * - "PROJECT ZENITH · THE CELESTIAL EYE" cosmic wordmark with glow
 * - Live UTC clock
 * - Location indicator with glassmorphism
 * - Live indicator
 * - Settings / Fullscreen actions
 */

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Settings,
  Maximize2,
  Signal,
  Clock,
  ChevronDown,
} from "lucide-react";

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface NavbarProps {
  locationName?: string;
  isLive?: boolean;
  onOpenSettings?: () => void;
  onOpenLocationPicker?: () => void;
  coords?: { lat: number; lng: number; alt: number } | null;
  cameraMode?: string;
  globeStatus?: "idle" | "initializing" | "ready" | "error";
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function Navbar({
  locationName = "Locating…",
  isLive = false,
  onOpenSettings,
  onOpenLocationPicker,
  coords = null,
  cameraMode,
  globeStatus,
}: NavbarProps) {
  const [localTime, setLocalTime] = useState("");
  const [utcTime, setUtcTime] = useState("");
  const [utcDate, setUtcDate] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setLocalTime(now.toLocaleTimeString("en-US", { hour12: false }));
      setUtcTime(now.toISOString().slice(11, 19));
      setUtcDate(now.toISOString().slice(0, 10));
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header
      className="fixed top-0 inset-x-0 z-navbar h-12 flex items-center justify-between px-4 gap-4"
      style={{
        background:
          "linear-gradient(180deg, rgba(6,8,22,0.97) 0%, rgba(6,8,22,0.75) 100%)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(59,130,246,0.12)",
        boxShadow: "0 1px 0 rgba(59,130,246,0.08), 0 4px 20px rgba(0,0,0,0.4)",
      }}
    >
      {/* ── Left: Cosmic Logo ─────────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <ZenithLogoV2 />
        <div className="hidden sm:block h-4 w-px" style={{ background: "rgba(59,130,246,0.3)" }} />
        <div className="hidden sm:flex flex-col">
          <span
            className="text-[9px] font-mono font-bold uppercase tracking-[0.25em]"
            style={{ color: "rgba(59,130,246,0.8)" }}
          >
            The Celestial Eye
          </span>
          <span
            className="text-[8px] font-mono uppercase tracking-[0.15em]"
            style={{ color: "rgba(255,255,255,0.25)" }}
          >
            AstralWeb Innovate
          </span>
        </div>
      </div>

      {/* ── Centre: Location & Camera Mode ─────────────────────────── */}
      <div className="flex items-center gap-3">
        <button
          id="navbar-location-btn"
          onClick={onOpenLocationPicker}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full
                     text-xs font-medium text-stardust-300
                     hover:text-stardust-100 transition-all duration-200
                     cursor-pointer min-w-0 group"
          style={{
            background: "rgba(15,17,35,0.8)",
            border: "1px solid rgba(59,130,246,0.2)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 0 12px rgba(59,130,246,0.08)",
          }}
        >
          <MapPin className="h-3 w-3 text-cyan-400 flex-shrink-0" />
          <span className="truncate max-w-[160px]">{locationName}</span>
          <ChevronDown className="h-3 w-3 text-stardust-500 flex-shrink-0 group-hover:text-stardust-300 transition-colors" />
        </button>

        {cameraMode && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full
                       text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400"
            style={{
              background: "rgba(6,182,212,0.06)",
              border: "1px solid rgba(6,182,212,0.2)",
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>Mode: {cameraMode}</span>
          </div>
        )}
      </div>

      {/* ── Right: Actions ────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 flex-shrink-0">

        {/* UTC Clock & Coordinates */}
        <div className="hidden lg:flex flex-col items-end">
          <div className="flex items-center gap-2">
            {coords && (
              <span className="font-mono text-[9px] text-cyan-400/90 mr-2 bg-cyan-950/30 px-2 py-0.5 rounded border border-cyan-800/20">
                {coords.lat.toFixed(2)}°N {coords.lng.toFixed(2)}°E {(coords.alt / 1000).toFixed(0)}km
              </span>
            )}
            <div className="flex items-center gap-1.5">
              <Clock className="h-2.5 w-2.5 text-stardust-600" />
              <span className="font-mono text-[11px] font-bold text-stardust-300 tabular-nums" title="Local Time">
                {localTime}
              </span>
            </div>
          </div>
          <span className="font-mono text-[9px] text-stardust-600 tabular-nums">{utcTime} UTC | {utcDate}</span>
        </div>

        <div className="hidden lg:block h-4 w-px mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />

        {/* Live indicator */}
        <LiveBadge isLive={isLive} />

        <div className="h-4 w-px mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />

        {/* Fullscreen */}
        <button
          id="navbar-fullscreen-btn"
          className="zenith-icon-btn"
          title="Fullscreen"
          aria-label="Fullscreen"
          onClick={() => {
            if (!document.fullscreenElement) {
              document.documentElement.requestFullscreen().catch(() => null);
            } else {
              document.exitFullscreen().catch(() => null);
            }
          }}
        >
          <Maximize2 className="h-4 w-4" />
        </button>

        {/* Settings */}
        <button
          id="navbar-settings-btn"
          className="zenith-icon-btn"
          title="Settings"
          aria-label="Settings"
          onClick={onOpenSettings}
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>

      {/* Globe Loading Progress Bar */}
      {globeStatus === "initializing" && (
        <motion.div
          className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500"
          initial={{ width: "0%" }}
          animate={{ width: "70%" }}
          transition={{ duration: 3, ease: "easeOut" }}
        />
      )}
      {globeStatus === "ready" && (
        <motion.div
          className="absolute bottom-0 left-0 h-[2px] bg-emerald-500 animate-pulse"
          initial={{ width: "70%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 0.5 }}
        />
      )}
    </header>
  );
}

/* ─── Zenith Logo V2 ─────────────────────────────────────────────────────── */

function ZenithLogoV2() {
  return (
    <div className="flex items-center gap-2.5">
      {/* Animated orbital icon */}
      <div className="relative flex items-center justify-center h-8 w-8">
        {/* Outer orbit ring — rotates */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0"
        >
          <svg viewBox="0 0 32 32" fill="none" className="h-8 w-8">
            <circle
              cx="16" cy="16" r="14"
              stroke="rgba(59,130,246,0.35)"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            {/* Orbiting dot */}
            <circle cx="16" cy="2" r="2" fill="#3b82f6" />
          </svg>
        </motion.div>

        {/* Inner orbit ring — counter-rotates */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute"
          style={{ width: 20, height: 20 }}
        >
          <svg viewBox="0 0 20 20" fill="none" className="w-full h-full">
            <circle
              cx="10" cy="10" r="8"
              stroke="rgba(6,182,212,0.5)"
              strokeWidth="1"
            />
            <circle cx="10" cy="2" r="1.5" fill="#06b6d4" />
          </svg>
        </motion.div>

        {/* Core planet */}
        <div
          className="relative z-10 h-4 w-4 rounded-full"
          style={{
            background: "radial-gradient(circle at 35% 35%, #3b82f6, #1d4ed8)",
            boxShadow: "0 0 12px rgba(59,130,246,0.6), 0 0 24px rgba(59,130,246,0.3)",
          }}
        />
      </div>

      {/* Wordmark */}
      <div className="relative">
        <span
          className="font-display font-black tracking-[0.15em] uppercase text-stardust-100"
          style={{
            fontSize: "1.1rem",
            textShadow: "0 0 20px rgba(59,130,246,0.6), 0 0 40px rgba(59,130,246,0.3)",
            letterSpacing: "0.15em",
          }}
        >
          ZENITH
        </span>
        {/* Subtle animated scanline */}
        <motion.div
          className="absolute bottom-0 left-0 h-[1px] bg-cyan-400"
          initial={{ width: "0%", opacity: 0.2 }}
          animate={{ width: ["0%", "100%", "0%"], opacity: [0.2, 0.8, 0.2] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
}

/* ─── Live Badge ─────────────────────────────────────────────────────────── */

function LiveBadge({ isLive }: { isLive: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md"
      style={{
        background: isLive ? "rgba(16,185,129,0.08)" : "rgba(255,255,255,0.03)",
        border: `1px solid ${isLive ? "rgba(16,185,129,0.25)" : "rgba(255,255,255,0.06)"}`,
      }}
    >
      <span className="relative flex h-1.5 w-1.5">
        {isLive && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        )}
        <span
          className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isLive ? "bg-emerald-400" : "bg-stardust-700"}`}
        />
      </span>
      <span
        className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
          isLive ? "text-emerald-400" : "text-stardust-600"
        }`}
      >
        {isLive ? "Live" : "Idle"}
      </span>
      <Signal className={`h-3 w-3 ${isLive ? "text-emerald-500" : "text-stardust-700"}`} />
    </motion.div>
  );
}
