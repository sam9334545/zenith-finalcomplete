"use client";

import { useQuery } from "@tanstack/react-query";
import type { Planet } from "@/services/planet.service";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";

async function fetchPlanets(lat: number, lng: number, t?: number): Promise<Planet[]> {
  const tParam = t ? `&t=${t}` : "";
  const res = await fetch(`/api/planets?lat=${lat}&lng=${lng}${tParam}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch planets data");
  return res.json();
}

export function usePlanets(customLat?: number, customLng?: number, simulatedMs?: number) {
  const { lat: contextLat, lng: contextLng } = useObserverLocation();
  const lat = customLat ?? contextLat;
  const lng = customLng ?? contextLng;

  // Quantize simulation time to 1-hour intervals to prevent React Query
  // from spamming HTTP requests during high-speed simulation clock ticks.
  const quantizedT = simulatedMs
    ? Math.floor(simulatedMs / 3600000) * 3600000
    : undefined;

  return useQuery<Planet[], Error>({
    queryKey: ["planets", lat, lng, quantizedT],
    queryFn: () => fetchPlanets(lat, lng, quantizedT),
    refetchInterval: 60000, // 1 minute
    staleTime: 30000,
    retry: 2,
  });
}

