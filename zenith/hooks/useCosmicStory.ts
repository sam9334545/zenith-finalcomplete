"use client";

import { useQuery } from "@tanstack/react-query";

interface StoryResponse {
  story: string;
}

async function fetchCosmicStory(lat: number, lng: number, locationName: string): Promise<StoryResponse> {
  const res = await fetch(`/api/story?lat=${lat}&lng=${lng}&locationName=${encodeURIComponent(locationName)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch cosmic story");
  return res.json();
}

export function useCosmicStory(lat: number, lng: number, locationName: string) {
  return useQuery<StoryResponse, Error>({
    queryKey: ["cosmic-story", lat, lng, locationName],
    queryFn: () => fetchCosmicStory(lat, lng, locationName),
    refetchInterval: 1800000, // 30 minutes (stories don't need rapid updating)
    staleTime: 600000, // 10 minutes cache
    retry: 1,
    refetchOnWindowFocus: false,
  });
}
