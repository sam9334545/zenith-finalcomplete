"use client";

import { useQuery } from "@tanstack/react-query";
import type { Satellite, SatellitePass } from "@/services/satellite.service";

interface SatellitesResponse {
  satellites: Satellite[];
  passes: SatellitePass[];
}

async function fetchSatellites(lat: number, lng: number): Promise<SatellitesResponse> {
  const isDemo = typeof window !== "undefined" && 
    (window.location.pathname.startsWith("/demo") || window.location.search.includes("demo=true"));
  
  const res = await fetch(`/api/satellites?lat=${lat}&lng=${lng}${isDemo ? "&demo=true" : ""}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch satellites data");
  return res.json();
}

export function useSatellites(lat: number, lng: number) {
  return useQuery<SatellitesResponse, Error>({
    queryKey: ["satellites", lat, lng],
    queryFn: () => fetchSatellites(lat, lng),
    refetchInterval: 30000,
    staleTime: 15000,
    retry: 2,
  });
}
