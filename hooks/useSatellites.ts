"use client";

import { useQuery } from "@tanstack/react-query";
import type { Satellite, SatellitePass } from "@/services/satellite.service";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";

interface SatellitesResponse {
  satellites: Satellite[];
  passes: SatellitePass[];
}

async function fetchSatellites(lat: number, lng: number, t?: number): Promise<SatellitesResponse> {
  const isDemo = typeof window !== "undefined" && 
    (window.location.pathname.startsWith("/demo") || window.location.search.includes("demo=true"));
  
  const tParam = t ? `&t=${t}` : "";
  const res = await fetch(`/api/satellites?lat=${lat}&lng=${lng}${isDemo ? "&demo=true" : ""}${tParam}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch satellites data");
  return res.json();
}

export function useSatellites(customLat?: number, customLng?: number, simulatedMs?: number) {
  const { lat: contextLat, lng: contextLng } = useObserverLocation();
  const lat = customLat ?? contextLat;
  const lng = customLng ?? contextLng;

  // Quantize simulation time to 30-minute intervals (1,800,000 ms)
  // to avoid React Query from spamming Next.js API endpoints.
  const quantizedT = simulatedMs
    ? Math.floor(simulatedMs / 1800000) * 1800000
    : undefined;

  return useQuery<SatellitesResponse, Error>({
    queryKey: ["satellites", lat, lng, quantizedT],
    queryFn: () => fetchSatellites(lat, lng, quantizedT),
    refetchInterval: 30000,
    staleTime: 15000,
    retry: 2,
  });
}

