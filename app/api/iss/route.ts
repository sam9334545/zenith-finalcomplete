import { NextResponse } from "next/server";
import { fetchIssPosition } from "@/services/iss.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const isDemo = url.searchParams.get("demo") === "true";
    const timeParam = url.searchParams.get("t");
    const now = timeParam ? Number(timeParam) : Date.now();
    
    if (isDemo) {
      // Return analytical calculation directly to avoid external request
      const periodMs = 92.8 * 60 * 1000;
      const t = (now % periodMs) / periodMs;
      const angle = t * 2 * Math.PI;
      const lat = 51.64 * Math.sin(angle);
      let lng = ((t * 360 * 1.5) % 360) - 180;
      if (lng < -180) lng += 360;
      if (lng > 180) lng -= 360;

      return NextResponse.json({
        name: "iss",
        id: 25544,
        latitude: lat,
        longitude: lng,
        altitude: 418 + 5 * Math.sin(angle),
        velocity: 27600,
        visibility: Math.sin(angle) > 0 ? "daylight" : "eclipsed",
        footprint: 4500,
        timestamp: Math.floor(now / 1000),
        units: "kilometers"
      });
    }

    const position = await fetchIssPosition(now);
    return NextResponse.json(position);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch ISS position", message: error.message },
      { status: 500 }
    );
  }
}
