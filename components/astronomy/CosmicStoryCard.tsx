"use client";

import { useCosmicStory } from "@/hooks/useCosmicStory";
import { Sparkles, RefreshCw, ShieldAlert } from "lucide-react";

interface CosmicStoryCardProps {
  lat: number;
  lng: number;
  locationName: string;
}

export function CosmicStoryCard({ lat, lng, locationName }: CosmicStoryCardProps) {
  const { data, isLoading, isError, error, refetch, isFetching } = useCosmicStory(lat, lng, locationName);

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-nebula-400 animate-pulse" />
          <span className="text-xs uppercase tracking-[0.3em] text-stardust-500 font-semibold">
            Cosmic Story Mode
          </span>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isLoading || isFetching}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stardust-400 hover:text-stardust-200 transition-colors disabled:opacity-50"
          title="Regenerate Cosmic Story"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin text-nebula-400" : ""}`} />
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <div className="h-4 bg-white/5 rounded w-3/4 animate-pulse" />
          <div className="h-4 bg-white/5 rounded animate-pulse" />
          <div className="h-4 bg-white/5 rounded w-5/6 animate-pulse" />
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-flare-500/20 bg-flare-500/5 p-3 text-center">
          <ShieldAlert className="mx-auto h-5 w-5 text-flare-400 mb-1" />
          <p className="text-xs text-stardust-400 font-medium">Narrator Stalled</p>
          <p className="text-[10px] text-stardust-500 mt-0.5">{error?.message || "Check connection."}</p>
        </div>
      ) : (
        <div className="text-xs text-stardust-300 leading-relaxed font-sans prose prose-invert prose-xs">
          {/* We can simply render the string. If it contains markdown headers/bullets, we format them neatly */}
          {data?.story.split("\n\n").map((para, i) => {
            if (para.startsWith("###")) {
              return (
                <h3 key={i} className="text-sm font-bold text-nebula-300 font-display mt-2 mb-1 uppercase tracking-wide">
                  {para.replace("###", "").trim()}
                </h3>
              );
            }
            return (
              <p key={i} className="mb-2.5 last:mb-0">
                {para}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
}
