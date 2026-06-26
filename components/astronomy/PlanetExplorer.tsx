"use client";

import { useState, useEffect } from "react";
import { usePlanets } from "@/hooks/usePlanets";
import { Globe2, ShieldAlert } from "lucide-react";

interface PlanetExplorerProps {
  lat: number;
  lng: number;
  locationName: string;
}

export function PlanetExplorer({ lat, lng, locationName }: PlanetExplorerProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const { data: planets, isLoading, isError, error } = usePlanets(lat, lng);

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
        <p className="text-sm text-stardust-300 font-semibold">Error Loading Planets</p>
        <p className="text-xs text-stardust-500 mt-1">{error?.message || "Could not fetch orbital data."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-stardust-500">
            Planet Explorer
          </p>
          <h2 className="mt-2 text-xl font-semibold text-stardust-100 font-display">
            Visible Planets from {locationName}
          </h2>
        </div>
        <p className="mt-3 text-xs leading-5 text-stardust-400">
          Computed using JPL Horizons orbital elements. Track their positions relative to the stars.
        </p>
      </div>

      <div className="grid gap-3">
        {(planets || []).map((planet) => {
          const riseTimeFormatted = mounted
            ? new Date(planet.riseTime).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
              })
            : "";

          return (
            <div
              key={planet.name}
              className="rounded-2xl border border-white/8 bg-white/4 p-4 hover:bg-white/8 transition-colors"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div
                    className="h-7 w-7 rounded-full flex items-center justify-center border border-white/10"
                    style={{ backgroundColor: `${planet.color}15`, color: planet.color }}
                  >
                    <Globe2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-stardust-100">{planet.name}</h3>
                    <p className="text-[11px] text-stardust-500 mt-0.5">
                      Rise Direction: <span className="font-semibold text-stardust-300">{planet.direction}</span>
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                    style={{ backgroundColor: `${planet.color}20`, color: planet.color }}
                  >
                    Mag {planet.magnitude}
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-2 gap-2 text-[11px] text-stardust-400">
                <div>
                  <span className="block text-stardust-500">Distance</span>
                  <span className="font-semibold text-stardust-200">{planet.distanceAu.toFixed(3)} AU</span>
                </div>
                <div className="text-right">
                  <span className="block text-stardust-500">Rise Time</span>
                  <span className="font-semibold text-stardust-200">{riseTimeFormatted}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
