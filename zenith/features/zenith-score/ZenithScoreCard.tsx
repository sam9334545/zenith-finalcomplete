"use client";

/**
 * features/zenith-score/ZenithScoreCard.tsx — V2.0
 *
 * Hero feature: animated circular gauge with gold cosmic ring,
 * radar chart, 11-component breakdown, cinematic scan sequence.
 */

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useZenithScore } from "@/hooks/useZenithScore";
import { ZenithScoreBreakdown } from "@/components/astronomy/ZenithScoreBreakdown";
import { ZenithScoreRadar, type RadarComponent } from "@/components/astronomy/ZenithScoreRadar";
import { CosmicStoryCard } from "@/components/astronomy/CosmicStoryCard";
import { Scan, Star, RefreshCw } from "lucide-react";

/* ─── Score config ───────────────────────────────────────────────────────── */

const SCORE_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  "90":  { label: "LEGENDARY",   icon: "🌟", color: "#f59e0b" },
  "80":  { label: "EXCEPTIONAL", icon: "✨", color: "#f59e0b" },
  "70":  { label: "GREAT",       icon: "⭐", color: "#34d399" },
  "60":  { label: "GOOD",        icon: "🌙", color: "#34d399" },
  "50":  { label: "DECENT",      icon: "🔭", color: "#38bdf8" },
  "40":  { label: "FAIR",        icon: "🌫", color: "#38bdf8" },
  "30":  { label: "MODEST",      icon: "🌁", color: "#94a3b8" },
  "20":  { label: "POOR",        icon: "🌧", color: "#94a3b8" },
  "10":  { label: "VERY POOR",   icon: "⛅", color: "#f87171" },
  "0":   { label: "UNUSABLE",    icon: "🌩", color: "#f87171" },
};

function getScoreLabel(score: number): { label: string; icon: string; color: string } {
  const thresholds = [90, 80, 70, 60, 50, 40, 30, 20, 10, 0];
  const key = thresholds.find((t) => score >= t) ?? 0;
  return SCORE_LABELS[String(key)] ?? { label: "UNUSABLE", icon: "🌩", color: "#f87171" };
}

/* ─── Animated Count-up ──────────────────────────────────────────────────── */

function useCountUp(target: number, duration = 1400) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (target === 0) return;
    const start = performance.now();
    const raf = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [target, duration]);

  return current;
}

/* ─── Circular Gauge ─────────────────────────────────────────────────────── */

interface CircularGaugeProps {
  score: number;
  size?: number;
}

function CircularGauge({ score, size = 180 }: CircularGaugeProps) {
  const displayScore = useCountUp(score, 1600);
  const label = getScoreLabel(score);
  const r = (size - 28) / 2;
  const circumference = 2 * Math.PI * r;
  const cx = size / 2;
  const cy = size / 2;
  // Start from top (-90deg), draw 270deg arc for gauge
  const gaugeArc = 270;
  const gaugeStart = -135; // degrees
  const filled = (score / 100) * gaugeArc;
  const dashTotal = (gaugeArc / 360) * circumference;
  const dashFilled = (filled / 360) * circumference;

  const startRad = (gaugeStart * Math.PI) / 180;
  const sx = cx + r * Math.cos(startRad);
  const sy = cy + r * Math.sin(startRad);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#f59e0b" />
            <stop offset="50%"  stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <filter id="gaugeGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Background track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="8"
          strokeDasharray={`${dashTotal} ${circumference}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(${gaugeStart} ${cx} ${cy})`}
        />

        {/* Glow track (blurred copy) */}
        <motion.circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(245,158,11,0.3)"
          strokeWidth="14"
          strokeDasharray={`${dashTotal} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(${gaugeStart} ${cx} ${cy})`}
          initial={{ strokeDashoffset: dashTotal }}
          animate={{ strokeDashoffset: dashTotal - dashFilled }}
          transition={{ duration: 1.6, ease: "easeOut", delay: 0.4 }}
        />

        {/* Main filled arc */}
        <motion.circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="url(#gaugeGrad)"
          strokeWidth="8"
          strokeDasharray={`${dashTotal} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(${gaugeStart} ${cx} ${cy})`}
          style={{ filter: "drop-shadow(0 0 6px rgba(245,158,11,0.8))" }}
          initial={{ strokeDashoffset: dashTotal }}
          animate={{ strokeDashoffset: dashTotal - dashFilled }}
          transition={{ duration: 1.6, ease: "easeOut", delay: 0.4 }}
        />

        {/* End cap dot */}
        <motion.circle
          r="5"
          fill="#f59e0b"
          style={{ filter: "drop-shadow(0 0 8px rgba(245,158,11,1))" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <animateMotion
            dur="0.001s"
            begin="indefinite"
            fill="freeze"
            path={`M ${sx} ${sy}`}
          />
        </motion.circle>

        {/* Inner ring decoration */}
        <circle
          cx={cx} cy={cy} r={r - 14}
          fill="none"
          stroke="rgba(59,130,246,0.12)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
      </svg>

      {/* Center score display */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.5, type: "spring" }}
          className="text-center"
        >
          <div
            className="font-display font-black tabular-nums"
            style={{
              fontSize: "3rem",
              lineHeight: 1,
              background: "linear-gradient(135deg, #f59e0b, #fcd34d, #f59e0b)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              backgroundSize: "200% auto",
              animation: "shimmer-gold 3s linear infinite",
              textShadow: "none",
            }}
          >
            {displayScore}
          </div>
          <div
            className="text-[10px] font-mono font-bold uppercase tracking-widest mt-1"
            style={{ color: label.color }}
          >
            {label.icon} {label.label}
          </div>
          <div className="text-[9px] text-stardust-600 font-mono mt-0.5">
            / 100 pts
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ─── Main Card ──────────────────────────────────────────────────────────── */

interface ZenithScoreCardProps {
  lat: number;
  lng: number;
}

export function ZenithScoreCard({ lat, lng }: ZenithScoreCardProps) {
  const { data, isLoading, isError, error, isFetching } = useZenithScore(lat, lng);
  const [showRadar, setShowRadar] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);

  const locationName =
    lat.toFixed(2) === "22.81" && lng.toFixed(2) === "86.20"
      ? "Jamshedpur, IN"
      : `Coords (${lat.toFixed(2)}, ${lng.toFixed(2)})`;

  useEffect(() => {
    if (!isLoading && data) {
      const t = setTimeout(() => setScanComplete(true), 500);
      return () => clearTimeout(t);
    }
  }, [isLoading, data]);

  const score = data?.zenithScore ?? 0;
  const scoreLabel = getScoreLabel(score);

  /* Build radar components from score breakdown */
  const radarComponents: RadarComponent[] = data?.components
    ? [
        { key: "iss",      label: "ISS",         value: Math.min(100, (data.components.issScore / 15) * 100),          maxValue: 15, color: "#34d399" },
        { key: "sat",      label: "Satellites",  value: Math.min(100, (data.components.satelliteScore / 8) * 100),      maxValue: 8,  color: "#38bdf8" },
        { key: "mag",      label: "Brightness",  value: Math.min(100, (data.components.satelliteScore / 7) * 100),      maxValue: 7,  color: "#60a5fa" },
        { key: "pln",      label: "Planets",     value: Math.min(100, (data.components.planetScore / 15) * 100),        maxValue: 15, color: "#fbbf24" },
        { key: "con",      label: "Const.",      value: Math.min(100, (data.components.constellationScore / 8) * 100),  maxValue: 8,  color: "#a78bfa" },
        { key: "wx",       label: "Weather",     value: Math.min(100, (data.components.weatherScore / 12) * 100),       maxValue: 12, color: "#34d399" },
        { key: "moon",     label: "Moon",        value: Math.min(100, ((data.components as any).moonScore ?? 50) / 10 * 100),   maxValue: 10, color: "#e2e8f0" },
        { key: "lp",       label: "Dark Sky",    value: Math.min(100, ((data.components as any).lightPollutionScore ?? 50) / 10 * 100), maxValue: 10, color: "#818cf8" },
        { key: "atm",      label: "Atmo.",       value: Math.min(100, ((data.components as any).atmosphericScore ?? 50) / 8 * 100), maxValue: 8, color: "#67e8f9" },
        { key: "swx",      label: "Space Wx",   value: Math.min(100, ((data.components as any).spaceWeatherScore ?? 0) / 4 * 100), maxValue: 4, color: "#f472b6" },
        { key: "met",      label: "Meteors",    value: Math.min(100, ((data.components as any).meteorScore ?? 0) / 3 * 100),   maxValue: 3, color: "#fb923c" },
      ]
    : [];

  /* Loading scan animation */
  if (isLoading) {
    return (
      <div className="space-y-4 p-1">
        <div className="flex flex-col items-center gap-4 py-8">
          {/* Scanning animation */}
          <div className="relative">
            <div
              className="h-32 w-32 rounded-full border-2"
              style={{
                borderColor: "rgba(245,158,11,0.3)",
                boxShadow: "0 0 30px rgba(245,158,11,0.15)",
              }}
            />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="absolute inset-2 rounded-full border border-dashed border-yellow-500/40"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute inset-6 rounded-full border border-blue-500/30"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <Scan className="h-8 w-8 text-yellow-500 animate-pulse" />
            </div>
            {/* Scan line */}
            <motion.div
              className="absolute inset-0 rounded-full overflow-hidden pointer-events-none"
            >
              <motion.div
                className="absolute inset-x-0 h-0.5"
                style={{ background: "linear-gradient(90deg, transparent, rgba(245,158,11,0.8), transparent)" }}
                animate={{ top: ["0%", "100%", "0%"] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          </div>
          <div className="text-center">
            <p className="text-xs font-mono text-stardust-400">SCANNING SKY METRICS</p>
            <p className="text-[10px] text-stardust-600 mt-1">Calibrating 11-component index…</p>
          </div>
          {/* Skeleton */}
          <div className="w-full space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded-xl zenith-skeleton" style={{ opacity: 1 - i * 0.2 }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-8 px-4">
        <div className="text-4xl mb-3">🌩</div>
        <p className="text-sm text-flare-400 font-mono">Score computation failed</p>
        <p className="text-xs text-stardust-600 mt-1">{error?.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-2">

      {/* ── Score Gauge ──────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="rounded-2xl p-5 relative overflow-hidden"
        style={{
          background: "rgba(10,10,31,0.85)",
          border: "1px solid rgba(245,158,11,0.2)",
          boxShadow: "0 0 40px rgba(245,158,11,0.08), inset 0 1px 0 rgba(255,255,255,0.06)",
        }}
      >
        {/* Gold corner accent */}
        <div
          className="absolute top-0 left-0 w-24 h-24 pointer-events-none"
          style={{
            background: "radial-gradient(circle at 0% 0%, rgba(245,158,11,0.15) 0%, transparent 60%)",
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-24 h-24 pointer-events-none"
          style={{
            background: "radial-gradient(circle at 100% 100%, rgba(59,130,246,0.08) 0%, transparent 60%)",
          }}
        />

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-stardust-500">
              Zenith Score V2
            </p>
            <p className="text-[9px] text-stardust-600 mt-0.5">11-Component Index</p>
          </div>
          {data?.updatedAt && (
            <div className="text-right">
              <p className="text-[9px] text-stardust-600 font-mono">Updated</p>
              <p className="text-[10px] text-stardust-400 font-mono">
                {new Date(data.updatedAt).toLocaleTimeString("en-US", { hour12: false })}
              </p>
            </div>
          )}
        </div>

        {/* Gauge centered */}
        <div className="flex flex-col items-center gap-3">
          {scanComplete && <CircularGauge score={score} size={180} />}

          {/* Interpretation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-center max-w-xs"
          >
            <p className="text-sm text-stardust-300 leading-relaxed">
              {data?.interpretation}
            </p>
          </motion.div>

          {/* Recommended action */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="px-4 py-2 rounded-xl text-xs font-medium text-center"
            style={{
              background: `${scoreLabel.color}12`,
              border: `1px solid ${scoreLabel.color}30`,
              color: scoreLabel.color,
            }}
          >
            {score >= 80 ? "🚀 Excellent night — go observe now!" :
             score >= 60 ? "🔭 Good conditions — recommended session" :
             score >= 40 ? "🌙 Selective viewing — bright objects only" :
             "🌧 Poor conditions — try again later"}
          </motion.div>
        </div>
      </motion.div>

      {/* ── Radar Chart ──────────────────────────────────────────────── */}
      {radarComponents.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="rounded-2xl p-4"
          style={{
            background: "rgba(10,10,31,0.7)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-stardust-500">
              Component Radar
            </p>
            <button
              onClick={() => setShowRadar((v) => !v)}
              className="text-[10px] text-blue-400 font-mono hover:text-blue-300 transition-colors"
            >
              {showRadar ? "Hide" : "Show"}
            </button>
          </div>
          <AnimatePresence>
            {showRadar && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex justify-center overflow-hidden"
              >
                <ZenithScoreRadar components={radarComponents} size={220} />
              </motion.div>
            )}
          </AnimatePresence>
          {!showRadar && (
            <p className="text-[10px] text-stardust-600 text-center font-mono">
              Tap &ldquo;Show&rdquo; to view 11-component breakdown
            </p>
          )}
        </motion.div>
      )}

      {/* ── Breakdown Bars ───────────────────────────────────────────── */}
      {data?.components && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="space-y-2"
        >
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-stardust-500 px-1">
            Score Breakdown
          </p>
          <ZenithScoreBreakdown components={data.components} />
        </motion.div>
      )}

      {/* ── Cosmic Story ─────────────────────────────────────────────── */}
      {!isLoading && (
        <CosmicStoryCard lat={lat} lng={lng} locationName={locationName} />
      )}

      {/* ── Refetch indicator ────────────────────────────────────────── */}
      {isFetching && !isLoading && (
        <div className="flex items-center gap-2 justify-center py-2">
          <RefreshCw className="h-3 w-3 text-stardust-600 animate-spin" />
          <span className="text-[10px] text-stardust-600 font-mono">Refreshing orbital indices…</span>
        </div>
      )}
    </div>
  );
}
