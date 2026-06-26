"use client";

import { useEvents } from "@/hooks/useEvents";
import { CountdownTimer } from "./SatelliteExplorer";
import { Satellite, Radio, Globe2, Sparkles, CloudSun, ShieldAlert } from "lucide-react";

interface EventFeedProps {
  lat: number;
  lng: number;
}

export function EventFeed({ lat, lng }: EventFeedProps) {
  const { data: events, isLoading, isError, error } = useEvents(lat, lng);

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
        <p className="text-sm text-stardust-300 font-semibold">Error Loading Events</p>
        <p className="text-xs text-stardust-500 mt-1">{error?.message || "Could not retrieve observation log."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-stardust-500">
              Observation Feed
            </p>
            <h2 className="mt-2 text-xl font-semibold text-stardust-100 font-display">
              Upcoming Sky Events
            </h2>
          </div>
          <div className="rounded-2xl bg-void-850 px-3 py-2 text-xs font-mono text-flare-400">
            {(events || []).length} events
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-stardust-400">
          Real-time astronomical countdowns adjusted for your exact geographical coordinates.
        </p>
      </div>

      <div className="grid gap-3">
        {(events || []).map((event) => (
          <div
            key={event.id}
            className={`rounded-2xl border p-4 transition-colors hover:bg-white/8 ${
              event.severity === "warning"
                ? "border-flare-500/25 bg-flare-500/5"
                : "border-white/8 bg-white/4"
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl flex-shrink-0 ${
                  event.severity === "warning"
                    ? "bg-flare-500/10 text-flare-400"
                    : "bg-white/5 text-stardust-300"
                }`}
              >
                {getEventIcon(event.category)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-stardust-100 truncate">{event.title}</h3>
                  <CountdownTimer targetDate={new Date(event.time)} />
                </div>
                <p className="mt-2 text-xs text-stardust-400 leading-relaxed">{event.description}</p>
                <div className="mt-3 text-[10px] text-stardust-500 flex items-center justify-between">
                  <span>Category: <span className="uppercase text-stardust-400">{event.category}</span></span>
                  <span>{new Date(event.time).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: event.category === "planet" || event.category === "moon" ? "UTC" : undefined
                  })}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function getEventIcon(category: string) {
  switch (category) {
    case "iss":
      return <Radio className="h-4 w-4" />;
    case "satellite":
      return <Satellite className="h-4 w-4" />;
    case "planet":
      return <Globe2 className="h-4 w-4" />;
    case "moon":
      return <Sparkles className="h-4 w-4" />;
    case "weather":
    default:
      return <CloudSun className="h-4 w-4" />;
  }
}
