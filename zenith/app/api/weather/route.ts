import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const lat = Number(url.searchParams.get("lat") ?? "22.8067");
    const lng = Number(url.searchParams.get("lng") ?? "86.2029");
    const isDemo = url.searchParams.get("demo") === "true";

    if (isDemo) {
      const seed = Math.sin(lat) * Math.cos(lng);
      const temperature = Math.round(15 + seed * 12);
      const cloudCover = Math.max(0, Math.round(40 + seed * 50));
      const windSpeed = Math.round(10 + seed * 8);
      const precipitation = cloudCover > 80 ? 2.5 : 0.0;
      
      return NextResponse.json({
        temperature,
        cloudCover,
        windSpeed,
        precipitation,
        updatedAt: new Date().toISOString(),
      });
    }

    const { fetchWeather } = await import("@/services/weather.service");
    const weather = await fetchWeather(lat, lng);
    return NextResponse.json(weather);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch weather", message: error.message },
      { status: 500 }
    );
  }
}
