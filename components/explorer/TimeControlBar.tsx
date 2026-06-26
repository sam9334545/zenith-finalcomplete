"use client";

/**
 * components/explorer/TimeControlBar.tsx
 *
 * Floating glassmorphism HUD for Cesium clock and simulation speed controls.
 * Features:
 *  - High-performance direct DOM text update for the UTC clock (bypasses React state overhead)
 *  - Simulation speed multipliers: 1×, 10×, 100×, 1000×, 10000×
 *  - Play/Pause toggle
 *  - Real-time synchronization button (resets clock to current local machine time and 1× multiplier)
 */

import React, { useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Clock } from "lucide-react";
import { useSimulationClock } from "@/contexts/SimulationClockContext";

interface TimeControlBarProps {
  viewer: any; // Cesium.Viewer | null
}

export function TimeControlBar({ viewer }: TimeControlBarProps) {
  const {
    multiplier,
    isPlaying,
    setMultiplier,
    togglePlay,
    resetToNow,
  } = useSimulationClock();
  
  const timeSpanRef = useRef<HTMLSpanElement>(null);

  // Listen to Cesium tick event to update time string
  useEffect(() => {
    if (!viewer) return;
    const Cesium = (window as any).Cesium;
    if (!Cesium) return;

    let lastSeconds = -1;

    const unregister = viewer.clock.onTick.addEventListener((clock: any) => {
      if (!timeSpanRef.current) return;

      const julianDate = clock.currentTime;
      try {
        const jsDate = Cesium.JulianDate.toDate(julianDate);
        const currentSeconds = jsDate.getSeconds();
        // Update DOM directly to prevent React state/render overhead at 60fps
        if (currentSeconds !== lastSeconds) {
          lastSeconds = currentSeconds;
          timeSpanRef.current.innerText = jsDate.toUTCString().replace("GMT", "UTC");
        }
      } catch {}
    });

    return () => {
      try {
        unregister();
      } catch {}
    };
  }, [viewer]);

  if (!viewer) return null;

  const handleTogglePlay = () => {
    togglePlay();
  };

  const handleSetSpeed = (mult: number) => {
    setMultiplier(mult);
  };

  const handleResetToRealtime = () => {
    resetToNow();
  };

  const speeds = [1, 10, 100, 1000, 10000];

  return (
    <div className="pointer-events-auto flex flex-col items-center gap-1.5">
      {/* Main glassmorphism controller */}
      <div className="flex items-center gap-4 px-4 py-2.5 bg-slate-950/82 border border-white/10 backdrop-blur-lg rounded-xl shadow-2xl shadow-purple-950/20">
        
        {/* Play/Pause Button */}
        <button
          onClick={handleTogglePlay}
          className={`flex items-center justify-center p-1.5 rounded-lg border transition-all duration-250 hover:scale-105 ${
            isPlaying
              ? "bg-purple-650/20 border-purple-500/30 text-purple-400 hover:bg-purple-600/30"
              : "bg-slate-900 border-white/5 text-slate-400 hover:text-slate-200"
          }`}
          title={isPlaying ? "Pause Simulation" : "Play Simulation"}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 fill-current ml-0.5" />
          )}
        </button>

        {/* Vertical divider */}
        <div className="w-[1px] h-6 bg-white/10" />

        {/* Speed Buttons */}
        <div className="flex items-center gap-1">
          {speeds.map((s) => (
            <button
              key={s}
              onClick={() => handleSetSpeed(s)}
              className={`px-2 py-1 rounded text-[10px] font-mono font-semibold transition-all duration-200 ${
                multiplier === s
                  ? "bg-white/15 text-purple-300 border border-purple-500/40 shadow-inner"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Vertical divider */}
        <div className="w-[1px] h-6 bg-white/10" />

        {/* Real-time sync */}
        <button
          onClick={handleResetToRealtime}
          className="p-1.5 rounded-lg border border-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
          title="Reset to Real-time UTC"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        {/* Current Julian/UTC timestamp display */}
        <div className="flex items-center gap-2.5 pl-2.5 border-l border-white/10">
          <Clock className="h-3.5 w-3.5 text-purple-400/80" />
          <div className="flex flex-col text-left">
            <span
              ref={timeSpanRef}
              className="text-[10px] font-mono tracking-wider text-slate-200 w-[205px] select-none"
            >
              CONNECTING CLOCK...
            </span>
            <span className="text-[8px] font-mono text-purple-400 font-bold uppercase tracking-wider mt-0.5">
              SIMULATION SPEED: {multiplier}x
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
