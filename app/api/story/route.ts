import { NextResponse } from "next/server";
import { generateCosmicStory } from "@/services/story.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const lat = Number(url.searchParams.get("lat") ?? "22.8067");
    const lng = Number(url.searchParams.get("lng") ?? "86.2029");
    const locationName = url.searchParams.get("locationName") ?? "Selected Location";
    const isDemo = url.searchParams.get("demo") === "true";
    const provider = (url.searchParams.get("provider") || "auto") as any;
    const storyType = url.searchParams.get("storyType") || undefined as any;
    const timeParam = url.searchParams.get("t");
    const now = timeParam ? Number(timeParam) : Date.now();

    if (isDemo) {
      const story = await generateCosmicStory({
        lat,
        lng,
        locationName,
        weather: { temperature: 19, cloudCover: 5, windSpeed: 6 },
        planets: ["Venus", "Mars", "Jupiter"],
        satellites: ["ISS (ZARYA)", "Hubble Space Telescope"],
        nextEvent: "ISS Overhead Pass",
        provider,
        storyType,
        simulatedMs: now,
      });
      return NextResponse.json({ story });
    }

    const { fetchWeather } = await import("@/services/weather.service");
    const { fetchPlanets } = await import("@/services/planet.service");
    const { getFallbackSatellites } = await import("@/services/satellite.service");
    const { fetchAggregatedEvents } = await import("@/services/event-aggregator.service");

    const [weather, planets, satellites, events] = await Promise.all([
      fetchWeather(lat, lng).catch(() => ({ temperature: 18, cloudCover: 10, windSpeed: 5 })),
      fetchPlanets(lat, lng, now).catch(() => []),
      Promise.resolve(getFallbackSatellites()),
      fetchAggregatedEvents(lat, lng).catch(() => []),
    ]);

    const planetNames = planets.map(p => p.name);
    const satNames = satellites.slice(0, 3).map(s => s.name);
    const nextEvent = events.find(e => new Date(e.time).getTime() > now)?.title ?? "";

    const story = await generateCosmicStory({
      lat,
      lng,
      locationName,
      weather,
      planets: planetNames,
      satellites: satNames,
      nextEvent,
      provider,
      storyType,
      simulatedMs: now,
    });

    return NextResponse.json({ story });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to generate cosmic story", message: error.message },
      { status: 500 }
    );
  }
}
