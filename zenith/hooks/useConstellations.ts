"use client";

import { useQuery } from "@tanstack/react-query";
import type { Constellation } from "@/services/constellation.service";

async function fetchConstellations(lat: number, lng: number): Promise<Constellation[]> {
  const res = await fetch(`/api/constellations?lat=${lat}&lng=${lng}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch constellations data");
  return res.json();
}

export function useConstellations(lat: number, lng: number) {
  return useQuery<Constellation[], Error>({
    queryKey: ["constellations", lat, lng],
    queryFn: () => fetchConstellations(lat, lng),
    refetchInterval: 120000, // 2 minutes
    staleTime: 60000,
    retry: 2,
  });
}
