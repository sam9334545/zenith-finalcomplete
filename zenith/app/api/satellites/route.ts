import { NextResponse } from "next/server";
import { getFallbackSatellites, getActiveSatellitePasses } from "@/services/satellite.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const lat = Number(url.searchParams.get("lat") ?? "22.8067");
    const lng = Number(url.searchParams.get("lng") ?? "86.2029");
    const isDemo = url.searchParams.get("demo") === "true";

    if (isDemo) {
      const satellites = getFallbackSatellites();
      const passes = await getActiveSatellitePasses(lat, lng);
      return NextResponse.json({ satellites, passes });
    }

    const { fetchSatellites } = await import("@/services/satellite.service");
    const [satellites, passes] = await Promise.all([
      fetchSatellites(),
      getActiveSatellitePasses(lat, lng),
    ]);

    return NextResponse.json({ satellites, passes });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch satellites", message: error.message },
      { status: 500 }
    );
  }
}
