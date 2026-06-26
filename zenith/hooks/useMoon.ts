import { useQuery } from "@tanstack/react-query";

export interface MoonInfo {
  phase: number;
  illumination: number;
  phaseName: string;
  observationImpact: number;
  riseTime: string;
  setTime: string;
  altitude: number;
  azimuth: number;
  nextFullMoon: string;
  nextNewMoon: string;
  distanceKm: number;
  updatedAt: string;
}

async function fetchMoonInfo(lat: number, lng: number): Promise<MoonInfo> {
  const res = await fetch(`/api/moon?lat=${lat}&lng=${lng}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load moon information");
  return res.json();
}

export function useMoon(lat: number, lng: number) {
  return useQuery<MoonInfo, Error>({
    queryKey: ["moon-phase", lat, lng],
    queryFn: () => fetchMoonInfo(lat, lng),
    refetchInterval: 30 * 60_000,
    staleTime: 15 * 60_000,
  });
}
