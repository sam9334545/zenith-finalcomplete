"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useIssPosition } from "@/hooks/useIss";
import { Radio } from "lucide-react";

interface IssPanelProps {
  onFollowClick: () => void;
  isFollowing: boolean;
}

function formatNumber(value: number, digits = 2) {
  return value.toFixed(digits);
}

export function IssPanel({ onFollowClick, isFollowing }: IssPanelProps) {
  const { data, isLoading, isError, error, isFetching } = useIssPosition();

  const updatedAt = useMemo(() => {
    if (!data) return "—";
    return new Date(data.timestamp * 1000).toISOString().slice(11, 19);
  }, [data]);

  const stats = [
    {
      label: "Latitude",
      value: data ? `${formatNumber(data.latitude, 4)}°` : "—",
      color: "text-aurora-400",
    },
    {
      label: "Longitude",
      value: data ? `${formatNumber(data.longitude, 4)}°` : "—",
      color: "text-aurora-400",
    },
    {
      label: "Altitude",
      value: data ? `${formatNumber(data.altitude, 1)} km` : "—",
      color: "text-pulsar-300",
    },
    {
      label: "Velocity",
      value: data ? `${Math.round(data.velocity).toLocaleString()} km/h` : "—",
      color: "text-pulsar-300",
    },
    {
      label: "Visibility",
      value: data ? data.visibility : "—",
      color: data?.visibility === "daylight" ? "text-corona-300" : "text-stardust-400",
    },
    {
      label: "Footprint",
      value: data ? `${Math.round(data.footprint)} km` : "—",
      color: "text-stardust-300",
    },
  ] as const;

  return (
    <div className="flex flex-col gap-4">
      {/* Header Card */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-xl bg-aurora-500/10 text-aurora-400">
                <Radio className="h-3.5 w-3.5" />
              </div>
              <p className="text-xs uppercase tracking-[0.3em] text-stardust-500">
                ISS Tracker
              </p>
              {isFetching && !isLoading && (
                <span className="h-1.5 w-1.5 rounded-full bg-aurora-500 animate-pulse" />
              )}
            </div>
            <h2 className="text-xl font-semibold text-stardust-100 font-display">
              International Space Station
            </h2>
          </div>
          <button
            type="button"
            onClick={onFollowClick}
            className={`rounded-full px-3 py-2 text-xs font-semibold transition-all duration-150 flex-shrink-0
              ${isFollowing
                ? "bg-aurora-500/20 text-aurora-300 border border-aurora-500/30 hover:bg-aurora-500/30"
                : "bg-white/8 text-stardust-200 border border-white/10 hover:bg-white/15"
              }`}
          >
            {isFollowing ? "📡 Following" : "Follow"}
          </button>
        </div>

        <p className="mt-4 text-sm leading-6 text-stardust-400">
          Live ISS position, altitude, and velocity updated every 5 seconds from Open Notify API with analytical fallback.
        </p>
      </div>

      {/* Live Data Grid */}
      <div className="grid gap-3 sm:grid-cols-2">
        {stats.map((item) => (
          <motion.div
            key={item.label}
            className="rounded-2xl border border-white/8 bg-white/4 p-4"
            animate={data ? { scale: [1, 1.01, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            <p className="text-[10px] uppercase tracking-[0.3em] text-stardust-500">
              {item.label}
            </p>
            <p className={`mt-2 text-lg font-semibold font-mono ${item.color}`}>
              {isLoading ? <span className="animate-pulse">—</span> : item.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Status Footer */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs uppercase tracking-[0.3em] text-stardust-500">Last Updated</span>
          <span className="text-xs font-mono text-stardust-400">{updatedAt} UTC</span>
        </div>
        <div className="rounded-2xl bg-void-850 p-3 text-sm text-stardust-300">
          {isLoading
            ? "Fetching live ISS telemetry from Open Notify API..."
            : isError
              ? `${error?.message ?? "Unable to load ISS data."} — Analytical propagation is active.`
              : "ISS position is rendering on the globe. Enable 'Follow' to track it live."}
        </div>
      </div>
    </div>
  );
}
