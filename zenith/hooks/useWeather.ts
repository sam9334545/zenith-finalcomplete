"use client";

import { useQuery } from "@tanstack/react-query";
import type { WeatherData } from "@/types/weather.types";

async function fetchWeather(lat: number, lng: number): Promise<WeatherData> {
  const res = await fetch(`/api/weather?lat=${lat}&lng=${lng}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch weather data");
  return res.json();
}

export function useWeather(lat: number, lng: number) {
  return useQuery<WeatherData, Error>({
    queryKey: ["weather", lat, lng],
    queryFn: () => fetchWeather(lat, lng),
    refetchInterval: 300000, // 5 minutes
    staleTime: 60000,
    retry: 2,
  });
}
