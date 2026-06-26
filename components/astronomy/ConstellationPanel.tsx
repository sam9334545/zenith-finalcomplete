"use client";

import { useConstellations } from "@/hooks/useConstellations";
import { Stars, ShieldAlert } from "lucide-react";

interface ConstellationPanelProps {
  lat: number;
  lng: number;
}

export function ConstellationPanel({ lat, lng }: ConstellationPanelProps) {
  const { data: constellations, isLoading, isError, error } = useConstellations(lat, lng);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-flare-500/20 bg-flare-500/5 p-4 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-flare-400 mb-2" />
        <p className="text-sm text-stardust-300 font-semibold">Error Loading Constellations</p>
        <p className="text-xs text-stardust-500 mt-1">{error?.message || "Could not load sky patterns."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 mt-6">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-stardust-500">
            Constellation Explorer
          </p>
          <h2 className="mt-2 text-xl font-semibold text-stardust-100 font-display">
            Sky Constellations
          </h2>
        </div>
        <p className="mt-3 text-xs leading-5 text-stardust-400">
          Turn on the Constellations layer to see glow-paths linking stars in real-time.
        </p>
      </div>

      <div className="grid gap-3">
        {(constellations || []).map((c) => (
          <div
            key={c.id}
            className="rounded-2xl border border-white/8 bg-white/4 p-4 hover:bg-white/8 transition-colors"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-300">
                  <Stars className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-stardust-100">{c.name} ({c.abbreviation})</h3>
                  <p className="text-[11px] text-stardust-500 mt-0.5">
                    Brightest Star: <span className="text-stardust-300">{c.brightestStar}</span>
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-semibold text-purple-300">
                  {c.visibilityScore}% visible
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs text-stardust-400 leading-relaxed">{c.description}</p>
            <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-stardust-500">
              <span>Best Observing Month</span>
              <span className="text-stardust-300 font-semibold">{c.bestMonth}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
