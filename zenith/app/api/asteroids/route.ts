import { NextResponse } from "next/server";

export const runtime = "edge";
export const revalidate = 3600; // 1 hour cache

export async function GET() {
  const apiKey = process.env.NASA_API_KEY ?? "DEMO_KEY";
  const todayStr = new Date().toISOString().slice(0, 10);
  const url = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${todayStr}&end_date=${todayStr}&api_key=${apiKey}`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    // Parse objects
    const objects = data.near_earth_objects?.[todayStr] ?? [];
    const formatted = objects.map((obj: any) => {
      const closeApproach = obj.close_approach_data?.[0];
      return {
        id: obj.id,
        name: obj.name,
        diameterMin: Math.round(obj.estimated_diameter?.meters?.estimated_diameter_min ?? 10),
        diameterMax: Math.round(obj.estimated_diameter?.meters?.estimated_diameter_max ?? 20),
        velocityKmh: Math.round(parseFloat(closeApproach?.relative_velocity?.kilometers_per_hour ?? "0")).toString(),
        missDistanceKm: Math.round(parseFloat(closeApproach?.miss_distance?.kilometers ?? "0")).toString(),
        missDistanceLd: parseFloat(closeApproach?.miss_distance?.lunar ?? "0").toFixed(1),
        isHazardous: obj.is_potentially_hazardous_asteroid ?? false,
        absoluteMagnitude: obj.absolute_magnitude_h ?? 22.0,
      };
    });

    return NextResponse.json({
      date: todayStr,
      asteroids: formatted,
      source: "NASA NEO API",
      updatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.warn("NASA Asteroids feed failed, using orbital fallback:", error);

    // Return high-fidelity mock data for the demo
    const fallbacks = [
      {
        id: "2026-NEO1",
        name: "(2026 AE5)",
        diameterMin: 45,
        diameterMax: 98,
        velocityKmh: "42120",
        missDistanceKm: "1248000",
        missDistanceLd: "3.2",
        isHazardous: false,
        absoluteMagnitude: 21.4,
      },
      {
        id: "2026-NEO2",
        name: "(2026 BM12)",
        diameterMin: 110,
        diameterMax: 245,
        velocityKmh: "68350",
        missDistanceKm: "4380000",
        missDistanceLd: "11.4",
        isHazardous: true,
        absoluteMagnitude: 19.1,
      },
      {
        id: "2026-NEO3",
        name: "(2026 CL2)",
        diameterMin: 8,
        diameterMax: 19,
        velocityKmh: "31200",
        missDistanceKm: "348000",
        missDistanceLd: "0.9", // triggers PHO / Close approach HUD
        isHazardous: false,
        absoluteMagnitude: 25.8,
      },
      {
        id: "2026-NEO4",
        name: "99942 Apophis",
        diameterMin: 340,
        diameterMax: 370,
        velocityKmh: "29800",
        missDistanceKm: "5820000",
        missDistanceLd: "15.1",
        isHazardous: true,
        absoluteMagnitude: 16.9,
      }
    ];

    return NextResponse.json({
      date: todayStr,
      asteroids: fallbacks,
      source: "Zenith Orbital Engine (Fallback)",
      updatedAt: new Date().toISOString(),
    });
  }
}
