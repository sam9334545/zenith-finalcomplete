"use client";

import { useQuery } from "@tanstack/react-query";
import type { Planet } from "@/services/planet.service";

async function fetchPlanets(lat: number, lng: number): Promise<Planet[]> {
  const res = await fetch(`/api/planets?lat=${lat}&lng=${lng}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch planets data");
  return res.json();
}

export function usePlanets(lat: number, lng: number) {
  return useQuery<Planet[], Error>({
    queryKey: ["planets", lat, lng],
    queryFn: () => fetchPlanets(lat, lng),
    refetchInterval: 60000, // 1 minute
    staleTime: 30000,
    retry: 2,
  });
}
