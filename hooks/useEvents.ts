"use client";

import { useQuery } from "@tanstack/react-query";
import type { EventItem } from "@/services/event-aggregator.service";
import { useObserverLocation } from "@/contexts/ObserverLocationContext";

async function fetchEvents(lat: number, lng: number): Promise<EventItem[]> {
  const res = await fetch(`/api/events?lat=${lat}&lng=${lng}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch events feed");
  return res.json();
}

export function useEvents(customLat?: number, customLng?: number) {
  const { lat: contextLat, lng: contextLng } = useObserverLocation();
  const lat = customLat ?? contextLat;
  const lng = customLng ?? contextLng;

  return useQuery<EventItem[], Error>({
    queryKey: ["events", lat, lng],
    queryFn: () => fetchEvents(lat, lng),
    refetchInterval: 30000, // 30 seconds to keep countdowns accurate
    staleTime: 15000,
    retry: 2,
  });
}

