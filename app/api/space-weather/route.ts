import { NextResponse } from "next/server";
import { fetchSpaceWeather, getDemoSpaceWeather } from "@/services/space-weather.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const lat = parseFloat(url.searchParams.get("lat") || "");
    const isDemo = url.searchParams.get("demo") === "true";

    const parsedLat = isNaN(lat) ? 22.8067 : lat;

    if (isDemo) {
      return NextResponse.json(getDemoSpaceWeather(parsedLat));
    }

    const data = await fetchSpaceWeather(parsedLat);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch space weather", message: error.message },
      { status: 500 }
    );
  }
}
