"use client";

import { useQuery } from "@tanstack/react-query";
import type { EventItem } from "@/services/event-aggregator.service";

async function fetchEvents(lat: number, lng: number): Promise<EventItem[]> {
  const res = await fetch(`/api/events?lat=${lat}&lng=${lng}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch events feed");
  return res.json();
}

export function useEvents(lat: number, lng: number) {
  return useQuery<EventItem[], Error>({
    queryKey: ["events", lat, lng],
    queryFn: () => fetchEvents(lat, lng),
    refetchInterval: 30000, // 30 seconds to keep countdowns accurate
    staleTime: 15000,
    retry: 2,
  });
}
