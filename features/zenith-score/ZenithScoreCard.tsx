"use client";

import { useState, useEffect } from "react";
import { useZenithScore } from "@/hooks/useZenithScore";
import { ZenithScoreBreakdown } from "@/components/astronomy/ZenithScoreBreakdown";
import { CosmicStoryCard } from "@/components/astronomy/CosmicStoryCard";

interface ZenithScoreCardProps {
  lat: number;
  lng: number;
}

export function ZenithScoreCard({ lat, lng }: ZenithScoreCardProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const { data, isLoading, isError, error, isFetching } = useZenithScore(lat, lng);

  // Approximate a human-readable location name from coordinates for Cosmic Story
  const locationName = lat.toFixed(2) === "22.81" && lng.toFixed(2) === "86.20" 
    ? "Jamshedpur, IN" 
    : `Coords (${lat.toFixed(2)}, ${lng.toFixed(2)})`;

  return (
    <div className="space-y-5">
      {/* Overall Score Glass Card */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-stardust-500">Zenith Score</p>
            <h2 className="mt-2 text-4xl font-semibold text-stardust-100 font-display">
              {isLoading ? "—" : data?.zenithScore ?? "—"}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-stardust-400">
              {isLoading
                ? "Calibrating sky metrics and weather transparency..."
                : isError
                  ? error?.message ?? "Unable to compute Zenith Score."
                  : data?.interpretation}
            </p>
          </div>
          <div className="rounded-3xl bg-void-850 px-4 py-3 text-right text-xs uppercase tracking-[0.3em] text-stardust-400 font-mono">
            <div>Updated</div>
            <div className="mt-2 text-stardust-200">
              {mounted && data?.updatedAt ? new Date(data.updatedAt).toLocaleTimeString("en-US", { hour12: false }) : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Score Breakdown Component */}
      {!isLoading && data?.components && (
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.3em] text-stardust-500 px-1">Score Breakdown</p>
          <ZenithScoreBreakdown components={data.components} />
        </div>
      )}

      {/* Cosmic Story Mode Integration */}
      {!isLoading && (
        <CosmicStoryCard lat={lat} lng={lng} locationName={locationName} />
      )}

      {/* Background Refetch indicator */}
      {isFetching && !isLoading && (
        <div className="rounded-2xl bg-void-850/50 border border-white/5 p-3 text-center text-xs text-stardust-500 font-mono">
          Refreshed orbital indices in background...
        </div>
      )}
    </div>
  );
}
