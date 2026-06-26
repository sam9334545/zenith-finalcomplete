"use client";

import React from "react";
import { OBSERVATORIES, type Observatory } from "@/lib/data/observatories";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { Telescope, ArrowRight } from "lucide-react";

export function ObservatoryPanel() {
  const handleFlyTo = (obs: Observatory) => {
    if (typeof window !== "undefined" && (window as any).flyToCesium) {
      // Ground observatories fly closer (e.g. 25km / 25000m altitude), space telescopes fly higher
      const height = obs.altitudeM > 10000 ? 2000000 : 25000;
      (window as any).flyToCesium(obs.lat, obs.lng, height);
    }
  };

  return (
    <div className="space-y-4 pb-4">
      <CosmicCard glowColor="rgba(6, 182, 212, 0.15)">
        <div className="flex items-center gap-2 mb-2">
          <Telescope className="h-5 w-5 text-cyan-400" />
          <h3 className="text-sm font-bold text-stardust-100 uppercase tracking-widest">
            Observatory Explorer
          </h3>
        </div>
        <p className="text-xs text-stardust-400">
          Fly the camera to the world&apos;s most advanced ground and space-based research telescopes.
        </p>
      </CosmicCard>

      <div className="space-y-3">
        {OBSERVATORIES.map((obs) => (
          <CosmicCard
            key={obs.name}
            glowColor="rgba(6, 182, 212, 0.12)"
            onClick={() => handleFlyTo(obs)}
            className="group cursor-pointer hover:border-cyan-500/25"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="text-sm font-bold text-stardust-200 group-hover:text-cyan-400 transition-colors flex items-center gap-2">
                  {obs.name}
                  <ArrowRight className="h-3 w-3 text-cyan-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </h4>
                <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mt-1 inline-block">
                  {obs.type}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold font-mono text-cyan-400">
                  {obs.apertureM > 0 ? `${obs.apertureM}m` : "N/A"}
                </span>
                <p className="text-[8px] text-stardust-600 font-mono">Aperture</p>
              </div>
            </div>

            <p className="text-xs text-stardust-400 leading-relaxed mb-3">
              {obs.description}
            </p>

            <div className="pt-2 border-t border-white/5 text-[10px] text-stardust-400">
              <span className="font-bold text-cyan-400 block mb-0.5">Recent Focus / Discovery</span>
              {obs.recentDiscovery}
            </div>

            <div className="flex justify-between text-[9px] font-mono text-stardust-600 mt-2">
              <span>Spectral: {obs.wavelength}</span>
              <span>Operator: {obs.operator}</span>
            </div>
          </CosmicCard>
        ))}
      </div>
    </div>
  );
}
