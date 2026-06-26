import { useQuery } from "@tanstack/react-query";
import type { ZenithScoreData } from "@/types/zenith-score.types";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";

async function fetchZenithScore(lat: number, lng: number): Promise<ZenithScoreData> {
  const response = await fetch(`/api/zenith-score?lat=${lat}&lng=${lng}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to load Zenith Score (${response.status})`);
  }

  return response.json();
}

export function useZenithScore(customLat?: number, customLng?: number) {
  const { lat: contextLat, lng: contextLng } = useObserverLocation();
  const lat = customLat ?? contextLat;
  const lng = customLng ?? contextLng;

  return useQuery<ZenithScoreData, Error>({
    queryKey: ["zenith-score", lat, lng],
    queryFn: () => fetchZenithScore(lat, lng),
    refetchInterval: 5 * 60_000,
    staleTime: 3 * 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

