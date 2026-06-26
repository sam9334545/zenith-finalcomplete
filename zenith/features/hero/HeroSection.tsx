"use client";

/**
 * features/hero/HeroSection.tsx — Zenith V3.0 REBUILD
 *
 * Layout:
 *   - Grid layout: 45% width glassmorphism left panel, 55% transparent right column
 *   - Clean premium typography using Space Grotesk, Inter, and Geist
 *   - Vivid cosmic accents (#00E5FF, #7B61FF, #00FFB3)
 *   - Day/night terminator, city lights, and clouds visible on right
 */

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, Compass, Globe, Orbit, ShieldAlert } from "lucide-react";

interface HeroSectionProps {
  onEnter: () => void;
}

/* ─── Minimal floating stat ──────────────────────────────────────────────── */

function HeroStat({
  label,
  value,
  color,
  delay,
}: {
  label: string;
  value: string;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      className="flex items-center gap-3 py-1.5 px-3 rounded-lg bg-white/[0.02] border border-white/[0.04]"
    >
      <span
        className="h-1.5 w-1.5 rounded-full flex-shrink-0"
        style={{ background: color, boxShadow: `0 0 8px ${color}` }}
      />
      <span className="text-[11px] font-medium text-slate-400 font-sans tracking-wide">{label}</span>
      <span className="text-[11px] font-mono font-bold ml-auto" style={{ color }}>
        {value}
      </span>
    </motion.div>
  );
}

/* ─── Scan line decoration ───────────────────────────────────────────────── */

function ScanLine({ delay = 0 }: { delay?: number }) {
  return (
    <motion.div
      className="absolute inset-x-0 h-px pointer-events-none"
      style={{
        background:
          "linear-gradient(90deg, transparent 0%, rgba(0, 229, 255, 0.15) 30%, rgba(123, 97, 255, 0.25) 50%, rgba(0, 229, 255, 0.15) 70%, transparent 100%)",
      }}
      animate={{ top: ["0%", "100%"] }}
      transition={{
        delay,
        duration: 5,
        repeat: Infinity,
        ease: "linear",
        repeatDelay: 5,
      }}
    />
  );
}

/* ─── Main Hero ──────────────────────────────────────────────────────────── */

const TITLE   = "PROJECT ZENITH";
const TAGLINE = "THE CELESTIAL EYE";

export function HeroSection({ onEnter }: HeroSectionProps) {
  const [phase, setPhase] = useState(0);
  const [localTime, setLocalTime] = useState("");
  const [utcTime, setUtcTime] = useState("");
  const [utcDate, setUtcDate] = useState("");
  const [exiting, setExiting] = useState(false);

  /* Reveal sequence: 0→title, 1→subtitle, 2→divider, 3→tagline, 4→stats, 5→cta */
  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 900),
      setTimeout(() => setPhase(3), 1400),
      setTimeout(() => setPhase(4), 1900),
      setTimeout(() => setPhase(5), 2400),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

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

  const handleEnter = useCallback(() => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => onEnter(), 600);
  }, [exiting, onEnter]);

  // Enter observatory keybind listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        handleEnter();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleEnter]);

  return (
    <motion.div
      key="hero-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: exiting ? 0.6 : 0.8, ease: "easeInOut" }}
      className="fixed inset-0 z-40 grid grid-cols-[45%_55%] h-screen w-screen items-center pointer-events-none bg-transparent"
    >
      {/* ── Left Column: Observatory Control Panel ─────────────────────── */}
      <div className="h-full flex flex-col justify-between p-8 lg:p-12 pointer-events-auto relative
                      bg-[#020617d9]/80 backdrop-blur-[24px] border-r border-[#00e5ff]/10">
        
        {/* Subtle decorative scan line inside panel */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
          <ScanLine delay={0} />
        </div>

        {/* Top HUD Section */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex items-center justify-between"
        >
          {/* Competition badge */}
          <div
            className="flex items-center gap-2 px-3 py-1 rounded-full"
            style={{
              background: "rgba(0, 255, 179, 0.06)",
              border: "1px solid rgba(0, 255, 179, 0.18)",
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#00ffb3] animate-pulse" />
            <span className="text-[9px] font-mono font-bold uppercase tracking-[0.15em] text-[#00ffb3]">
              AstralWeb Innovate · AaRuush &apos;26
            </span>
          </div>

          {/* Clock */}
          <div className="text-right font-mono">
            <div className="text-[12px] font-bold text-slate-200 tabular-nums tracking-wide" title="Local Time">
              {localTime}
            </div>
            <div className="text-[9px] text-slate-500 tabular-nums">
              {utcTime} UTC | {utcDate}
            </div>
          </div>
        </motion.div>

        {/* Central Brand & Control Hub */}
        <div className="my-auto py-8">
          
          {/* Eyebrow */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: phase >= 1 ? 1 : 0 }}
            transition={{ duration: 0.5 }}
            className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-[#00e5ff] mb-4"
          >
            Observatory Interface v3.0
          </motion.p>

          {/* Title */}
          <div className="overflow-hidden mb-2">
            <h1
              className="font-display font-black uppercase text-white"
              style={{
                fontSize: "clamp(2.4rem, 4vw, 4.2rem)",
                lineHeight: 0.95,
                letterSpacing: "0.05em",
                textShadow: "0 0 32px rgba(0, 229, 255, 0.35), 0 0 64px rgba(123, 97, 255, 0.15)",
              }}
            >
              {TITLE.split("").map((char, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 15 }}
                  animate={phase >= 1 ? { opacity: 1, y: 0 } : {}}
                  transition={{
                    delay: i * 0.03,
                    duration: 0.4,
                    ease: "easeOut",
                  }}
                  style={{ display: "inline-block" }}
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </h1>
          </div>

          {/* Subtitle */}
          <AnimatePresence>
            {phase >= 2 && (
              <motion.h2
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="font-display font-semibold uppercase mb-6"
                style={{
                  fontSize: "clamp(0.95rem, 1.5vw, 1.35rem)",
                  letterSpacing: "0.2em",
                  color: "#7b61ff",
                  textShadow: "0 0 20px rgba(123, 97, 255, 0.4)",
                }}
              >
                {TAGLINE}
              </motion.h2>
            )}
          </AnimatePresence>

          {/* Divider */}
          <AnimatePresence>
            {phase >= 3 && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="w-24 h-[2px] mb-6"
                style={{
                  background: "linear-gradient(90deg, #00e5ff, #7b61ff, transparent)",
                  transformOrigin: "left",
                }}
              />
            )}
          </AnimatePresence>

          {/* Tagline description */}
          <AnimatePresence>
            {phase >= 3 && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-slate-400 mb-8 leading-relaxed text-xs lg:text-sm font-sans tracking-wide"
              >
                Connect to real-time orbital paths, compute atmospheric clarity scores, 
                and discover planets via geocentric visual coordinates.
              </motion.p>
            )}
          </AnimatePresence>

          {/* Dynamic Mission Parameters */}
          <AnimatePresence>
            {phase >= 4 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="grid grid-cols-2 gap-3 mb-8"
              >
                <HeroStat label="ISS TRACKING" value="Live Coordinates" color="#00ffb3" delay={0} />
                <HeroStat label="CELESTIAL PRIMS" value="True 3D Radii" color="#00e5ff" delay={0.05} />
                <HeroStat label="ZENITH INDEX" value="11-Stream Analytical" color="#7b61ff" delay={0.1} />
                <HeroStat label="OBSERVATORY" value="Online" color="#00ffb3" delay={0.15} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* CTA Trigger */}
          <AnimatePresence>
            {phase >= 5 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col gap-3"
              >
                <button
                  onClick={handleEnter}
                  id="hero-enter-btn"
                  className="group relative flex items-center gap-3 self-start
                             px-7 py-3 rounded-full font-semibold text-xs uppercase
                             tracking-[0.15em] overflow-hidden transition-all duration-300 pointer-events-auto"
                  style={{
                    background: "linear-gradient(135deg, rgba(0, 229, 255, 0.15), rgba(123, 97, 255, 0.1))",
                    border: "1px solid rgba(0, 229, 255, 0.4)",
                    color: "#00e5ff",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#00e5ff";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.boxShadow =
                      "0 0 24px rgba(0, 229, 255, 0.35), 0 0 48px rgba(123, 97, 255, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(0, 229, 255, 0.4)";
                    e.currentTarget.style.color = "#00e5ff";
                    e.currentTarget.style.boxShadow = "";
                  }}
                >
                  <span className="relative z-10 font-mono">Enter Observatory</span>
                  <ArrowRight className="h-3.5 w-3.5 relative z-10 transition-transform duration-300 group-hover:translate-x-1" />
                </button>

                {/* Keybind hint */}
                <motion.button
                  animate={{ y: [0, 4, 0] }}
                  transition={{ duration: 3.0, repeat: Infinity }}
                  onClick={handleEnter}
                  className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300
                             transition-colors self-start pointer-events-auto mt-2"
                >
                  <ChevronDown className="h-3 w-3" />
                  <span className="text-[9px] font-mono uppercase tracking-[0.15em]">
                    or press space / enter
                  </span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom telemetry indicators */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: phase >= 5 ? 1 : 0, y: phase >= 5 ? 0 : 10 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap gap-x-5 gap-y-2 pt-5 border-t border-cyan-500/10"
        >
          {[
            { icon: Globe, label: "Copernicus/Bing" },
            { icon: Orbit, label: "Kepler VSOP87" },
            { icon: Compass, label: "WGS84 Ellipsoid" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <Icon className="h-3 w-3 text-slate-600" />
              <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500">
                {label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── Right Column: Cinematic Target Focus Area ────────────────── */}
      <div className="h-full w-full pointer-events-none relative flex items-center justify-center">
        {/* Subtle HUD crosshair centered in right column to highlight the Earth globe */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={phase >= 2 ? { opacity: 0.15, scale: 1 } : {}}
          transition={{ duration: 1.0 }}
          className="absolute h-64 w-64 rounded-full border border-dashed border-[#00e5ff] flex items-center justify-center pointer-events-none"
        >
          <div className="h-4 w-4 border-l border-t border-[#00e5ff] absolute top-0 left-0" />
          <div className="h-4 w-4 border-r border-t border-[#00e5ff] absolute top-0 right-0" />
          <div className="h-4 w-4 border-l border-b border-[#00e5ff] absolute bottom-0 left-0" />
          <div className="h-4 w-4 border-r border-b border-[#00e5ff] absolute bottom-0 right-0" />
          <div className="h-1.5 w-1.5 rounded-full bg-[#00e5ff]" />
        </motion.div>
      </div>
    </motion.div>
  );
}
