import { NextResponse } from "next/server";
import { getAnalyticalPlanets } from "@/services/planet.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const lat = Number(url.searchParams.get("lat") ?? "22.8067");
    const lng = Number(url.searchParams.get("lng") ?? "86.2029");
    const isDemo = url.searchParams.get("demo") === "true";
    const timeParam = url.searchParams.get("t");
    const nowMs = timeParam ? Number(timeParam) : undefined;

    if (isDemo) {
      const planets = getAnalyticalPlanets(lat, lng, nowMs);
      return NextResponse.json(planets);
    }

    const { fetchPlanets } = await import("@/services/planet.service");
    const planets = await fetchPlanets(lat, lng, nowMs);
    return NextResponse.json(planets);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch planets", message: error.message },
      { status: 500 }
    );
  }
}
