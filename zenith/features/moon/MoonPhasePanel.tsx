"use client";

import React from "react";
import { useMoon } from "@/hooks/useMoon";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { Moon, Calendar, EyeOff, Compass, Navigation } from "lucide-react";

interface MoonPhasePanelProps {
  lat: number;
  lng: number;
}

function getMoonPhasePath(phase: number): string {
  // Radius of 45, center at 50,50
  if (phase <= 0.02 || phase >= 0.98) return ""; // New Moon
  if (phase >= 0.48 && phase <= 0.52) {
    return "M 50,5 A 45,45 0 1,1 50,95 A 45,45 0 1,1 50,5 Z"; // Full Moon
  }

  const isWaxing = phase < 0.5;
  const pct = isWaxing ? phase * 2 : (1 - phase) * 2; // 0 to 1 to 0
  const rx = Math.abs(45 - pct * 90);

  if (isWaxing) {
    if (pct < 0.5) {
      // Crescent
      return `M 50,5 A 45,45 0 0,1 50,95 A ${rx},45 0 0,0 50,5 Z`;
    } else {
      // Gibbous
      return `M 50,5 A 45,45 0 0,1 50,95 A ${rx},45 0 0,1 50,5 Z`;
    }
  } else {
    if (pct < 0.5) {
      // Crescent
      return `M 50,95 A 45,45 0 0,1 50,5 A ${rx},45 0 0,0 50,95 Z`;
    } else {
      // Gibbous
      return `M 50,95 A 45,45 0 0,1 50,5 A ${rx},45 0 0,1 50,95 Z`;
    }
  }
}

export function MoonPhasePanel({ lat, lng }: MoonPhasePanelProps) {
  const { data, isLoading, isError, error } = useMoon(lat, lng);

  if (isLoading) {
    return (
      <div className="space-y-4 p-1">
        <div className="h-40 rounded-2xl bg-void-900/60 border border-white/5 animate-pulse flex items-center justify-center">
          <span className="text-xs text-stardust-500 font-mono">LOADING LUNAR EPHEMERIS...</span>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="text-center py-8">
        <div className="text-3xl mb-2">🌑</div>
        <p className="text-sm text-flare-400 font-mono">Moon Phase unavailable</p>
        <p className="text-xs text-stardust-600 mt-1">{error?.message ?? "API Error"}</p>
      </div>
    );
  }

  const phasePath = getMoonPhasePath(data.phase);
  const impactColor = data.observationImpact >= 7 ? "#34d399" : data.observationImpact >= 4 ? "#f59e0b" : "#f87171";

  return (
    <div className="space-y-4 pb-4">
      {/* Visual Phase Card */}
      <CosmicCard glowColor="rgba(255,255,255,0.08)" className="flex flex-col items-center py-6">
        <div className="relative w-28 h-28 mb-3 flex items-center justify-center">
          {/* Moon base (shadowed background) */}
          <svg className="w-full h-full" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="#111224" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            
            {/* Moon craters detail */}
            <g opacity="0.15" fill="white">
              <circle cx="35" cy="40" r="6" />
              <circle cx="65" cy="55" r="8" />
              <circle cx="48" cy="70" r="5" />
              <circle cx="55" cy="25" r="4" />
            </g>

            {/* Illuminated shape */}
            {phasePath && (
              <path
                d={phasePath}
                fill="#f1f5f9"
                style={{ filter: "drop-shadow(0 0 8px rgba(241,245,249,0.5))" }}
              />
            )}
          </svg>
        </div>

        <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-stardust-500">Lunar Phase</span>
        <h3 className="text-xl font-black text-stardust-100 mt-0.5">{data.phaseName}</h3>
        <p className="text-xs text-stardust-400 mt-1">{data.illumination}% Illumination</p>
      </CosmicCard>

      {/* Observation Impact */}
      <CosmicCard glowColor={`${impactColor}25`}>
        <div className="flex items-center gap-2 mb-3">
          <EyeOff className="h-4 w-4" style={{ color: impactColor }} />
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-stardust-200">Observation Interference</span>
        </div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-2xl font-black font-mono" style={{ color: impactColor }}>{data.observationImpact}/10</span>
          <span className="text-xs text-stardust-400">
            {data.observationImpact >= 7 ? "Minimal sky glow" : data.observationImpact >= 4 ? "Moderate wash out" : "Severe glare — stargazing blocked"}
          </span>
        </div>
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${data.observationImpact * 10}%`, backgroundColor: impactColor }} />
        </div>
      </CosmicCard>

      {/* Horizon Details */}
      <div className="grid grid-cols-2 gap-3">
        <CosmicCard hoverGlow={false} className="p-3">
          <div className="flex items-center gap-1.5 mb-1 text-stardust-500">
            <Compass className="h-3.5 w-3.5 text-blue-400" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Moonrise</span>
          </div>
          <span className="text-sm font-bold font-mono text-stardust-200">
            {new Date(data.riseTime).toLocaleTimeString("en-US", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", hour12: false })}
          </span>
        </CosmicCard>

        <CosmicCard hoverGlow={false} className="p-3">
          <div className="flex items-center gap-1.5 mb-1 text-stardust-500">
            <Compass className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Moonset</span>
          </div>
          <span className="text-sm font-bold font-mono text-stardust-200">
            {new Date(data.setTime).toLocaleTimeString("en-US", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", hour12: false })}
          </span>
        </CosmicCard>
      </div>

      {/* Ephemeris Stats */}
      <CosmicCard hoverGlow={false} className="space-y-3">
        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center gap-2 text-stardust-400">
            <Navigation className="h-3.5 w-3.5" />
            <span>Position HUD</span>
          </div>
          <span className="font-mono font-bold text-stardust-200">Alt {data.altitude}° / Az {data.azimuth}°</span>
        </div>

        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center gap-2 text-stardust-400">
            <Moon className="h-3.5 w-3.5" />
            <span>Earth Distance</span>
          </div>
          <span className="font-mono font-bold text-stardust-200">{data.distanceKm.toLocaleString()} km</span>
        </div>

        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center gap-2 text-stardust-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>Next Full Moon</span>
          </div>
          <span className="font-mono font-bold text-amber-400">{data.nextFullMoon}</span>
        </div>

        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center gap-2 text-stardust-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>Next New Moon</span>
          </div>
          <span className="font-mono font-bold text-blue-400">{data.nextNewMoon}</span>
        </div>
      </CosmicCard>
    </div>
  );
}
