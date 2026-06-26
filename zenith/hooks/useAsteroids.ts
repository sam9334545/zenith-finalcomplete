import { useQuery } from "@tanstack/react-query";

export interface Asteroid {
  id: string;
  name: string;
  diameterMin: number;
  diameterMax: number;
  velocityKmh: string;
  missDistanceKm: string;
  missDistanceLd: string;
  isHazardous: boolean;
  absoluteMagnitude: number;
}

export interface AsteroidsInfo {
  date: string;
  asteroids: Asteroid[];
  source: string;
  updatedAt: string;
}

async function fetchAsteroidsInfo(): Promise<AsteroidsInfo> {
  const res = await fetch("/api/asteroids", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load asteroid close approaches");
  return res.json();
}

export function useAsteroids() {
  return useQuery<AsteroidsInfo, Error>({
    queryKey: ["asteroids-feed"],
    queryFn: fetchAsteroidsInfo,
    refetchInterval: 60 * 60_000,
    staleTime: 30 * 60_000,
  });
}
