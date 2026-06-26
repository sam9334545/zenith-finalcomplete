"use client";

import { useQuery } from "@tanstack/react-query";
import type { Constellation } from "@/services/constellation.service";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";

async function fetchConstellations(lat: number, lng: number): Promise<Constellation[]> {
  const res = await fetch(`/api/constellations?lat=${lat}&lng=${lng}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch constellations data");
  return res.json();
}

export function useConstellations(customLat?: number, customLng?: number, simulatedMs?: number) {
  const { lat: contextLat, lng: contextLng } = useObserverLocation();
  const lat = customLat ?? contextLat;
  const lng = customLng ?? contextLng;

  // Quantize simulation time to 2-hour intervals to prevent React Query
  // from spamming HTTP requests during high-speed simulation ticks.
  const quantizedT = simulatedMs
    ? Math.floor(simulatedMs / 7200000) * 7200000
    : undefined;

  return useQuery<Constellation[], Error>({
    queryKey: ["constellations", lat, lng, quantizedT],
    queryFn: () => fetchConstellations(lat, lng),
    refetchInterval: 120000, // 2 minutes
    staleTime: 60000,
    retry: 2,
  });
}

