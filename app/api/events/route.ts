import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const lat = Number(url.searchParams.get("lat") ?? "22.8067");
    const lng = Number(url.searchParams.get("lng") ?? "86.2029");
    const isDemo = url.searchParams.get("demo") === "true";

    if (isDemo) {
      const now = new Date();
      return NextResponse.json([
        {
          id: "demo-event-iss",
          title: "ISS Overhead Pass",
          category: "iss",
          time: new Date(now.getTime() + 15 * 60 * 1000).toISOString(),
          description: "International Space Station will pass over your location at an altitude of 418km.",
          severity: "info",
        },
        {
          id: "demo-event-moon",
          title: "Moonrise",
          category: "moon",
          time: new Date(now.getTime() + 45 * 60 * 1000).toISOString(),
          description: "The Moon rises above the horizon, increasing sky illumination.",
          severity: "info",
        },
        {
          id: "demo-event-weather",
          title: "Clear Sky Conditions",
          category: "weather",
          time: now.toISOString(),
          description: "Stargazing conditions are optimal with clear skies and low wind speed.",
          severity: "info",
        }
      ]);
    }

    const { fetchAggregatedEvents } = await import("@/services/event-aggregator.service");
    const events = await fetchAggregatedEvents(lat, lng);
    return NextResponse.json(events);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch events", message: error.message },
      { status: 500 }
    );
  }
}
