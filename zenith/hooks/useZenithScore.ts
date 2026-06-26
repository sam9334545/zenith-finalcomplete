import { useQuery } from "@tanstack/react-query";
import type { ZenithScoreData } from "@/types/zenith-score.types";

const DEFAULT_LAT = 22.8067;
const DEFAULT_LNG = 86.2029;

async function fetchZenithScore(lat: number, lng: number): Promise<ZenithScoreData> {
  const response = await fetch(`/api/zenith-score?lat=${lat}&lng=${lng}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to load Zenith Score (${response.status})`);
  }

  return response.json();
}

export function useZenithScore(lat = DEFAULT_LAT, lng = DEFAULT_LNG) {
  return useQuery<ZenithScoreData, Error>({
    queryKey: ["zenith-score", lat, lng],
    queryFn: () => fetchZenithScore(lat, lng),
    refetchInterval: 5 * 60_000,
    staleTime: 3 * 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}
