"use client";

import React, { useState, useEffect } from "react";
import { DEEP_SPACE_MISSIONS } from "@/lib/data/deep-space-missions";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { Navigation, Clock } from "lucide-react";

export function DeepSpacePanel() {
  const [ticker, setTicker] = useState(0);

  useEffect(() => {
    // Ticker to animate distances in real time (e.g. speed in km/s)
    const interval = setInterval(() => {
      setTicker((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4 pb-4">
      <CosmicCard glowColor="rgba(167, 139, 250, 0.15)">
        <div className="flex items-center gap-2 mb-2">
          <Navigation className="h-5 w-5 text-purple-400" />
          <h3 className="text-sm font-bold text-stardust-100 uppercase tracking-widest">
            Deep Space Explorer
          </h3>
        </div>
        <p className="text-xs text-stardust-400">
          Tracking humanity&apos;s active probes as they venture through the outer solar system and interstellar space.
        </p>
      </CosmicCard>

      <div className="space-y-3">
        {DEEP_SPACE_MISSIONS.map((mission) => {
          // Compute real-time distance drift
          const speedKms = mission.speedKmh / 3600;
          const driftKm = ticker * speedKms;
          const driftAu = driftKm / 149597870.7; // 1 AU in km
          const liveDistanceAu = mission.distanceAu + driftAu;
          const liveDistanceKm = (mission.distanceAu * 149597870.7) + driftKm;

          return (
            <CosmicCard key={mission.name} glowColor="rgba(167, 139, 250, 0.12)">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="text-sm font-bold text-stardust-200">{mission.name}</h4>
                  <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase rounded bg-purple-500/10 border border-purple-500/30 text-purple-400">
                    {mission.target}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold font-mono text-purple-300">
                    {liveDistanceAu.toFixed(5)} AU
                  </span>
                  <p className="text-[8px] text-stardust-600 font-mono">Distance from Earth</p>
                </div>
              </div>

              <p className="text-xs text-stardust-400 leading-relaxed mb-3">
                {mission.description}
              </p>

              {/* Real-time stats */}
              <div className="space-y-2 py-2 border-y border-white/5 text-xs font-mono text-stardust-300">
                <div className="flex justify-between">
                  <span className="text-stardust-500">Live Distance:</span>
                  <span>{Math.round(liveDistanceKm).toLocaleString()} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stardust-500">Velocity:</span>
                  <span>{mission.speedKmh.toLocaleString()} km/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stardust-500">Signal Delay (OWLT):</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-purple-400" />
                    {mission.oneWayLightTimeHours.toFixed(2)} hours
                  </span>
                </div>
              </div>

              <div className="pt-2 text-[10px] text-stardust-400">
                <span className="font-bold text-purple-400 block mb-0.5">Recent Milestone</span>
                {mission.recentMilestone}
              </div>

              <div className="flex justify-between text-[9px] font-mono text-stardust-600 mt-2">
                <span>Launch: {mission.launchDate}</span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {mission.status}
                </span>
              </div>
            </CosmicCard>
          );
        })}
      </div>
    </div>
  );
}
