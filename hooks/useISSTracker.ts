"use client";

import { useQuery } from "@tanstack/react-query";
import type { IssPosition } from "@/services/iss.service";

async function fetchIss(t?: number): Promise<IssPosition> {
  const isDemo = typeof window !== "undefined" && 
    (window.location.pathname.startsWith("/demo") || window.location.search.includes("demo=true"));
  
  const tParam = t ? `?t=${t}` : "";
  const demoParam = isDemo ? (tParam ? "&demo=true" : "?demo=true") : "";
  const res = await fetch(`/api/iss${tParam}${demoParam}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch ISS tracking data");
  return res.json();
}

export function useISSTracker(simulatedMs?: number) {
  const isSimulation = simulatedMs !== undefined && Math.abs(simulatedMs - Date.now()) > 5000;
  // If simulation is active, quantize to 1 minute to prevent request spam
  const quantizedT = isSimulation && simulatedMs
    ? Math.floor(simulatedMs / 60000) * 60000
    : undefined;

  return useQuery<IssPosition, Error>({
    queryKey: ["iss-tracker", quantizedT],
    queryFn: () => fetchIss(quantizedT),
    refetchInterval: isSimulation ? false : 5000,
    refetchIntervalInBackground: !isSimulation,
    staleTime: isSimulation ? 30000 : 2000,
    retry: 3,
  });
}
