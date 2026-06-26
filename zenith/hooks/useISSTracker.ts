"use client";

import { useQuery } from "@tanstack/react-query";
import type { IssPosition } from "@/services/iss.service";

async function fetchIss(): Promise<IssPosition> {
  const isDemo = typeof window !== "undefined" && 
    (window.location.pathname.startsWith("/demo") || window.location.search.includes("demo=true"));
  
  const res = await fetch(`/api/iss${isDemo ? "?demo=true" : ""}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch ISS tracking data");
  return res.json();
}

export function useISSTracker() {
  return useQuery<IssPosition, Error>({
    queryKey: ["iss-tracker"],
    queryFn: fetchIss,
    refetchInterval: 5000,
    refetchIntervalInBackground: true,
    staleTime: 2000,
    retry: 3,
  });
}
