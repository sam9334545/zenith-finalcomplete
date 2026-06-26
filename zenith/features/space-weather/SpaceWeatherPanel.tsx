"use client";

import React from "react";
import { useSpaceWeather } from "@/hooks/useSpaceWeather";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { Zap, ShieldAlert, Compass, Sun, Eye, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

interface SpaceWeatherPanelProps {
  lat: number;
}

export function SpaceWeatherPanel({ lat }: SpaceWeatherPanelProps) {
  const { data, isLoading, isError, error, isFetching } = useSpaceWeather(lat);

  if (isLoading) {
    return (
      <div className="space-y-4 p-1">
        <div className="h-40 rounded-2xl bg-void-900/60 border border-white/5 animate-pulse flex items-center justify-center">
          <span className="text-xs text-stardust-500 font-mono">LOADING HELIOPHYSICS DATA...</span>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="text-center py-8">
        <div className="text-3xl mb-2">☄️</div>
        <p className="text-sm text-flare-400 font-mono">Space Weather unavailable</p>
        <p className="text-xs text-stardust-600 mt-1">{error?.message ?? "API Error"}</p>
      </div>
    );
  }

  const kpColor = data.kpIndex >= 5 ? "#f472b6" : data.kpIndex >= 3 ? "#f59e0b" : "#34d399";
  const flareColor = data.solarFlare.active ? "#f87171" : "#38bdf8";

  return (
    <div className="space-y-4 pb-4">
      {/* Kp Gauge */}
      <CosmicCard glowColor={`${kpColor}20`} hoverGlow>
        <div className="flex justify-between items-start mb-3">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-stardust-500">Planetary K-Index</span>
            <h3 className="text-lg font-bold text-stardust-100 mt-0.5">{data.kpLevel}</h3>
          </div>
          <div className="flex items-center gap-2">
            {isFetching && <RefreshCw className="h-3 w-3 text-stardust-500 animate-spin" />}
            <span className="text-2xl font-black font-mono" style={{ color: kpColor }}>Kp {data.kpIndex}</span>
          </div>
        </div>

        {/* Visual Gauge bar */}
        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden mt-4 mb-2">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${(data.kpIndex / 9) * 100}%`, backgroundColor: kpColor }}
          />
        </div>
        <div className="flex justify-between text-[8px] font-mono text-stardust-600">
          <span>0 (QUIET)</span>
          <span>5 (G1 STORM)</span>
          <span>9 (G5 STORM)</span>
        </div>
      </CosmicCard>

      {/* Aurora Forecast */}
      <CosmicCard glowColor="rgba(52,211,153,0.15)">
        <div className="flex items-center gap-2 mb-3">
          <Eye className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-stardust-200">Aurora Probability</span>
        </div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-3xl font-black font-mono text-emerald-400">{data.aurora.chance}%</span>
          <span className="text-xs font-medium text-stardust-400 text-right max-w-[180px]">{data.aurora.description}</span>
        </div>
        {data.aurora.alert && (
          <div className="flex items-center gap-2 mt-3 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <ShieldAlert className="h-4 w-4 text-emerald-400 animate-bounce" />
            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">Active Aurora Alert in your area!</span>
          </div>
        )}
      </CosmicCard>

      {/* Heliophysics metrics */}
      <div className="grid grid-cols-2 gap-3">
        <CosmicCard hoverGlow={false} className="p-3">
          <div className="flex items-center gap-1.5 mb-1 text-stardust-500">
            <Sun className="h-3.5 w-3.5 text-blue-400" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Solar Flare</span>
          </div>
          <span className="text-xl font-bold font-mono" style={{ color: flareColor }}>Class {data.solarFlare.class}</span>
          <p className="text-[9px] text-stardust-600 font-mono mt-0.5">{data.solarFlare.fluxStr} W/m²</p>
        </CosmicCard>

        <CosmicCard hoverGlow={false} className="p-3">
          <div className="flex items-center gap-1.5 mb-1 text-stardust-500">
            <Compass className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Solar Wind</span>
          </div>
          <span className="text-xl font-bold font-mono text-amber-400">{data.solarWind.speed} km/s</span>
          <p className="text-[9px] text-stardust-600 font-mono mt-0.5">Bz Magnetic: {data.solarWind.bz} nT</p>
        </CosmicCard>
      </div>

      {/* 3-Day Forecast */}
      <CosmicCard glowColor="rgba(255,255,255,0.05)">
        <span className="text-[9px] font-mono uppercase tracking-widest text-stardust-500 mb-3 block">Geomagnetic Trend (Kp)</span>
        <div className="flex justify-between items-end gap-2 h-16 pt-2">
          {data.forecast.map((f, idx) => {
            const heightPct = Math.min(100, Math.max(10, (f.kp / 9) * 100));
            const barCol = f.kp >= 5 ? "rgba(244,114,182,0.8)" : f.kp >= 3 ? "rgba(245,158,11,0.8)" : "rgba(52,211,153,0.8)";
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[9px] font-mono text-stardust-400">Kp {f.kp.toFixed(1)}</span>
                <div className="w-full bg-white/5 rounded-t-md overflow-hidden animate-pulse" style={{ height: "40px" }}>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{ delay: idx * 0.1, duration: 0.6 }}
                    className="w-full rounded-t-md"
                    style={{ backgroundColor: barCol }}
                  />
                </div>
                <span className="text-[8px] font-mono text-stardust-600">{f.label}</span>
              </div>
            );
          })}
        </div>
      </CosmicCard>
    </div>
  );
}
