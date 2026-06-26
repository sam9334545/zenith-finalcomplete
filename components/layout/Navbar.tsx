"use client";

/**
 * components/layout/Navbar.tsx
 *
 * Fixed top navigation bar.
 * - Zenith wordmark (left)
 * - Location indicator (centre)
 * - Settings / user actions (right)
 * - Glass morphism surface over the globe
 */

import React from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Settings,
  HelpCircle,
  Maximize2,
  Signal,
  Sparkles,
} from "lucide-react";

/* ─── Props ──────────────────────────────────────────────────────────────── */

interface NavbarProps {
  /** Currently selected location name, e.g. "Jamshedpur, IN" */
  locationName?: string;
  /** Whether ISS/satellite data is actively streaming */
  isLive?: boolean;
  onOpenSettings?: () => void;
  onOpenLocationPicker?: () => void;
}

/* ─── Component ──────────────────────────────────────────────────────────── */

export function Navbar({
  locationName = "Locating…",
  isLive = false,
  onOpenSettings,
  onOpenLocationPicker,
}: NavbarProps) {
  return (
    <header
      className="fixed top-0 inset-x-0 z-navbar h-14
                 flex items-center justify-between px-4 gap-4"
      style={{
        background:
          "linear-gradient(180deg, rgba(4,5,13,0.95) 0%, rgba(4,5,13,0.6) 100%)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* ── Left: Logo ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <ZenithLogo />
        <div className="hidden sm:block h-4 w-px bg-white/10" />
        <span
          className="hidden sm:block text-[10px] font-mono font-medium
                     uppercase tracking-[0.2em] text-stardust-500"
        >
          Sky Intelligence
        </span>
      </div>

      {/* ── Centre: Location pill ────────────────────────────────────── */}
      <button
        onClick={onOpenLocationPicker}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full
                   zenith-glass border border-white/8 text-xs font-medium
                   text-stardust-300 hover:text-stardust-100 hover:border-white/14
                   transition-all duration-200 cursor-pointer min-w-0"
      >
        <MapPin className="h-3 w-3 text-pulsar-400 flex-shrink-0" />
        <span className="truncate max-w-[180px]">{locationName}</span>
      </button>

      {/* ── Right: Actions ───────────────────────────────────────────── */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {/* Demo link */}
        <a
          href="/demo"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-widest
                     text-nebula-300 border border-nebula-500/30 bg-nebula-500/10 hover:bg-nebula-500/20 transition-colors"
        >
          <Sparkles className="h-3 w-3" />
          Demo
        </a>

        {/* Live indicator */}
        <LiveBadge isLive={isLive} />

        {/* Divider */}
        <div className="h-4 w-px bg-white/10 mx-1" />

        {/* Help */}
        <button
          className="zenith-icon-btn"
          title="Help"
          aria-label="Help"
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        {/* Fullscreen */}
        <button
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
          className="zenith-icon-btn"
          title="Settings"
          aria-label="Settings"
          onClick={onOpenSettings}
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}

/* ─── Zenith Logo ────────────────────────────────────────────────────────── */

function ZenithLogo() {
  return (
    <div className="flex items-center gap-2">
      {/* Icon mark: concentric orbit arcs */}
      <div className="relative flex items-center justify-center h-7 w-7">
        <svg
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-7 w-7"
        >
          {/* Outer arc */}
          <circle
            cx="14" cy="14" r="12"
            stroke="rgba(109,40,217,0.5)"
            strokeWidth="1"
            strokeDasharray="6 3"
          />
          {/* Mid arc */}
          <circle
            cx="14" cy="14" r="8"
            stroke="rgba(56,189,248,0.6)"
            strokeWidth="1"
          />
          {/* Core planet */}
          <circle cx="14" cy="14" r="4" fill="#6d28d9" />
          {/* Satellite dot */}
          <circle cx="14" cy="2" r="1.5" fill="#38bdf8" />
        </svg>
      </div>

      {/* Wordmark */}
      <span
        className="text-base font-display font-bold tracking-[0.12em] uppercase
                   text-stardust-100 text-glow-nebula"
      >
        Zenith
      </span>
    </div>
  );
}

/* ─── Live Badge ─────────────────────────────────────────────────────────── */

interface LiveBadgeProps {
  isLive: boolean;
}

function LiveBadge({ isLive }: LiveBadgeProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-1.5 px-2 py-1 rounded-md"
    >
      <span className="relative flex h-1.5 w-1.5">
        {isLive && (
          <span
            className="animate-ping absolute inline-flex h-full w-full
                         rounded-full bg-aurora-400 opacity-75"
          />
        )}
        <span
          className={`relative inline-flex rounded-full h-1.5 w-1.5
            ${isLive ? "bg-aurora-400" : "bg-stardust-700"}`}
        />
      </span>
      <span
        className={`text-[10px] font-mono font-semibold uppercase tracking-wider
          ${isLive ? "text-aurora-400" : "text-stardust-600"}`}
      >
        {isLive ? "Live" : "Idle"}
      </span>
      <Signal className={`h-3 w-3 ${isLive ? "text-aurora-500" : "text-stardust-700"}`} />
    </motion.div>
  );
}
