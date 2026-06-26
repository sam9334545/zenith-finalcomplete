import { useQuery } from "@tanstack/react-query";

export interface SpaceWeatherInfo {
  kpIndex: number;
  kpLevel: string;
  kpHistory: Array<{ time: string; kp: number }>;
  solarFlare: {
    class: string;
    flux: number;
    fluxStr: string;
    active: boolean;
  };
  solarWind: {
    speed: number;
    bz: number;
    bzSouth: boolean;
  };
  aurora: {
    chance: number;
    alert: boolean;
    description: string;
  };
  forecast: Array<{ label: string; kp: number }>;
  updatedAt: string;
}

async function fetchSpaceWeather(lat: number): Promise<SpaceWeatherInfo> {
  const res = await fetch(`/api/space-weather?lat=${lat}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load space weather");
  return res.json();
}

export function useSpaceWeather(lat: number) {
  return useQuery<SpaceWeatherInfo, Error>({
    queryKey: ["space-weather", lat],
    queryFn: () => fetchSpaceWeather(lat),
    refetchInterval: 5 * 60_000,
    staleTime: 3 * 60_000,
  });
}
