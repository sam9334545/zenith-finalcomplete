"use client";

import { useSatellites } from "@/hooks/useSatellites";
import { useEffect, useState } from "react";
import { Satellite, ShieldAlert } from "lucide-react";

interface SatelliteExplorerProps {
  lat: number;
  lng: number;
  locationName: string;
}

export function SatelliteExplorer({ lat, lng, locationName }: SatelliteExplorerProps) {
  const { data, isLoading, isError, error } = useSatellites(lat, lng);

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
        <p className="text-sm text-stardust-300 font-semibold">Error Loading Satellites</p>
        <p className="text-xs text-stardust-500 mt-1">{error?.message || "Please check your network."}</p>
      </div>
    );
  }

  const satellites = data?.satellites || [];
  const passes = data?.passes || [];

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-stardust-500">
              Satellite Explorer
            </p>
            <h2 className="mt-2 text-xl font-semibold text-stardust-100 font-display">
              Active Passes — {locationName}
            </h2>
          </div>
          <div className="rounded-2xl bg-void-850 px-3 py-2 text-xs font-mono text-pulsar-300">
            {satellites.length} in range
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-stardust-400">
          The globe renders live tracks. Yellow indicators show objects currently rising above the horizon.
        </p>
      </div>

      <div className="grid gap-3">
        {passes.slice(0, 5).map((pass, idx) => (
          <div
            key={`${pass.name}-${idx}`}
            className="rounded-2xl border border-white/8 bg-white/4 p-4 hover:bg-white/8 transition-colors"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-pulsar-500/10 text-pulsar-300">
                  <Satellite className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-stardust-100">{pass.name}</p>
                  <p className="text-[11px] text-stardust-500 mt-0.5">
                    Direction: <span className="font-semibold text-stardust-300">{pass.azimuth}</span>
                  </p>
                </div>
              </div>
              <div className="text-right">
                <CountdownTimer targetDate={new Date(pass.riseTime)} />
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-stardust-400">
              <span>Peak Elevation</span>
              <span className="text-pulsar-300 font-semibold">{pass.maxElevation}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CountdownTimer({ targetDate }: { targetDate: Date }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    function update() {
      const diff = targetDate.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft("OVERHEAD");
        return;
      }
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      
      const formatted = hrs > 0 
        ? `${hrs}h ${mins}m` 
        : `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
      setTimeLeft(formatted);
    }

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <span className="inline-block rounded-lg px-2.5 py-1 text-xs font-mono font-semibold bg-white/5 text-stardust-200">
      {timeLeft}
    </span>
  );
}
