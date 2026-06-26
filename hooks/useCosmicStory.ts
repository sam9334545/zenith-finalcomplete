"use client";

import { useQuery } from "@tanstack/react-query";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";

interface StoryResponse {
  story: string;
}

async function fetchCosmicStory(
  lat: number,
  lng: number,
  locationName: string,
  provider?: string,
  storyType?: string,
  t?: number
): Promise<StoryResponse> {
  let url = `/api/story?lat=${lat}&lng=${lng}&locationName=${encodeURIComponent(locationName)}`;
  if (provider) {
    url += `&provider=${provider}`;
  }
  if (storyType) {
    url += `&storyType=${storyType}`;
  }
  if (t) {
    url += `&t=${t}`;
  }
  
  const res = await fetch(url, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch cosmic story");
  return res.json();
}

export function useCosmicStory(
  customLat?: number,
  customLng?: number,
  customLocationName?: string,
  provider?: string,
  storyType?: string,
  simulatedMs?: number
) {
  const { lat: contextLat, lng: contextLng, locationName: contextLocationName } = useObserverLocation();
  const lat = customLat ?? contextLat;
  const lng = customLng ?? contextLng;
  const locationName = customLocationName ?? contextLocationName;

  return useQuery<StoryResponse, Error>({
    queryKey: ["cosmic-story", lat, lng, locationName, provider, storyType, simulatedMs],
    queryFn: () => fetchCosmicStory(lat, lng, locationName, provider, storyType, simulatedMs),
    refetchInterval: 1800000, // 30 minutes
    staleTime: 600000, // 10 minutes cache
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

