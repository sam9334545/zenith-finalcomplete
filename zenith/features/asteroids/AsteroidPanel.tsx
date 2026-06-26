"use client";

import React from "react";
import { useAsteroids } from "@/hooks/useAsteroids";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { AlertTriangle, ShieldCheck, Compass, Info, Zap } from "lucide-react";

export function AsteroidPanel() {
  const { data, isLoading, isError, error } = useAsteroids();

  if (isLoading) {
    return (
      <div className="space-y-4 p-1">
        <div className="h-40 rounded-2xl bg-void-900/60 border border-white/5 animate-pulse flex items-center justify-center">
          <span className="text-xs text-stardust-500 font-mono">SCANNING NEAR EARTH OBJECTS...</span>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="text-center py-8">
        <div className="text-3xl mb-2">☄️</div>
        <p className="text-sm text-flare-400 font-mono">Asteroid Feed unavailable</p>
        <p className="text-xs text-stardust-600 mt-1">{error?.message ?? "API Error"}</p>
      </div>
    );
  }

  // Count hazardous asteroids
  const phaCount = data.asteroids.filter((a) => a.isHazardous).length;

  return (
    <div className="space-y-4 pb-4">
      {/* Alert Header */}
      <CosmicCard
        glowColor={phaCount > 0 ? "rgba(248, 113, 113, 0.2)" : "rgba(52, 211, 153, 0.1)"}
        className="flex items-center gap-4"
      >
        <div
          className="p-3 rounded-full flex-shrink-0"
          style={{
            backgroundColor: phaCount > 0 ? "rgba(248, 113, 113, 0.1)" : "rgba(52, 211, 153, 0.1)",
            color: phaCount > 0 ? "#f87171" : "#34d399",
          }}
        >
          {phaCount > 0 ? (
            <AlertTriangle className="h-6 w-6 animate-pulse" />
          ) : (
            <ShieldCheck className="h-6 w-6" />
          )}
        </div>
        <div>
          <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-stardust-500">
            {data.source}
          </span>
          <h3 className="text-sm font-bold text-stardust-100 mt-0.5">
            {phaCount > 0 ? `${phaCount} Potentially Hazardous Asteroids` : "No threats detected today"}
          </h3>
          <p className="text-[10px] text-stardust-400">
            Tracking {data.asteroids.length} close approaches for {data.date}
          </p>
        </div>
      </CosmicCard>

      {/* Asteroids List */}
      <div className="space-y-3">
        {data.asteroids.map((ast) => {
          const isClose = parseFloat(ast.missDistanceLd) < 1.5;
          const cardGlow = ast.isHazardous
            ? "rgba(248, 113, 113, 0.15)"
            : isClose
            ? "rgba(245, 158, 11, 0.15)"
            : "rgba(59, 130, 246, 0.06)";

          return (
            <CosmicCard key={ast.id} glowColor={cardGlow}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="text-sm font-bold text-stardust-200 flex items-center gap-1.5">
                    {ast.name}
                    {ast.isHazardous && (
                      <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase rounded bg-red-500/10 border border-red-500/30 text-red-400">
                        PHA
                      </span>
                    )}
                    {isClose && (
                      <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase rounded bg-amber-500/10 border border-amber-500/30 text-amber-400">
                        Close Pass
                      </span>
                    )}
                  </h4>
                  <p className="text-[10px] text-stardust-500 font-mono mt-0.5">
                    Size: {ast.diameterMin}m – {ast.diameterMax}m diameter
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className="text-xs font-bold font-mono"
                    style={{ color: ast.isHazardous ? "#f87171" : isClose ? "#fbbf24" : "#38bdf8" }}
                  >
                    {ast.missDistanceLd} LD
                  </span>
                  <p className="text-[8px] text-stardust-600 font-mono">Miss Distance</p>
                </div>
              </div>

              {/* Progress visual of miss distance */}
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden my-3">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, (1 / parseFloat(ast.missDistanceLd)) * 20)}%`,
                    backgroundColor: ast.isHazardous ? "#f87171" : isClose ? "#fbbf24" : "#38bdf8",
                  }}
                />
              </div>

              {/* Approach metrics */}
              <div className="flex justify-between text-[10px] font-mono text-stardust-400 pt-1 border-t border-white/5">
                <div className="flex items-center gap-1">
                  <Compass className="h-3 w-3 text-stardust-500" />
                  <span>Velocity: {parseInt(ast.velocityKmh).toLocaleString()} km/h</span>
                </div>
                <span>Distance: {(parseInt(ast.missDistanceKm) / 1e6).toFixed(2)}M km</span>
              </div>
            </CosmicCard>
          );
        })}
      </div>
    </div>
  );
}
