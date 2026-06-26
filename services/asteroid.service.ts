import { cache } from "@/lib/cache";

export interface NearEarthObject {
  id: string;
  name: string;
  closeApproachDate: string;
  closeApproachTime: string; // HH:MM
  missDistanceKm: number;
  missDistanceLd: number;    // Lunar Distances
  velocityKms: number;       // relative velocity in km/s
  estimatedDiameterMinM: number;
  estimatedDiameterMaxM: number;
  isPotentiallyHazardous: boolean;
  absoluteMagnitude: number;
  sizeComparison: string;    // "House-sized", "Stadium-sized"
  hazardScore: number;       // 0 - 100 indicator
  impactEquivalent: string;  // Torino Scale / descriptive impact
}

const CACHE_KEY = "zenith:asteroids";
const CACHE_TTL = 3600; // 1 hour

export async function fetchAsteroids(daysAhead = 7): Promise<NearEarthObject[]> {
  const cached = await cache.get<NearEarthObject[]>(CACHE_KEY);
  if (cached) return cached;

  const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";
  const start = new Date();
  const end = new Date(start.getTime() + daysAhead * 24 * 3600 * 1000);

  const startStr = start.toISOString().split("T")[0];
  const endStr = end.toISOString().split("T")[0];

  try {
    const response = await fetch(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${startStr}&end_date=${endStr}&api_key=${apiKey}`,
      { signal: AbortSignal.timeout(5000) }
    );

    if (!response.ok) {
      throw new Error(`NASA NEO API responded with status ${response.status}`);
    }

    const data = await response.json();
    const neoList: NearEarthObject[] = [];

    if (data.near_earth_objects) {
      Object.keys(data.near_earth_objects).forEach((date) => {
        const objects = data.near_earth_objects[date] || [];
        objects.forEach((obj: any) => {
          const approach = obj.close_approach_data?.[0];
          if (!approach) return;

          const missDistanceKm = parseFloat(approach.miss_distance?.kilometers) || 0;
          const missDistanceLd = missDistanceKm / 384400; // Earth-Moon distance
          const velocityKms = parseFloat(approach.relative_velocity?.kilometers_per_second) || 0;
          const estDiameterMin = obj.estimated_diameter?.meters?.estimated_diameter_min || 0;
          const estDiameterMax = obj.estimated_diameter?.meters?.estimated_diameter_max || 0;
          const meanDiameter = (estDiameterMin + estDiameterMax) / 2;

          const sizeComparison = getSizeComparison(meanDiameter);
          const hazardScore = calculateHazardScore(missDistanceLd, meanDiameter, obj.is_potentially_hazardous_asteroid);
          const impactEquivalent = getImpactEquivalent(meanDiameter);

          neoList.push({
            id: obj.id || String(Math.random()),
            name: obj.name || "Unknown NEO",
            closeApproachDate: date,
            closeApproachTime: approach.close_approach_date_full?.split(" ")?.[1] || "12:00",
            missDistanceKm,
            missDistanceLd,
            velocityKms,
            estimatedDiameterMinM: estDiameterMin,
            estimatedDiameterMaxM: estDiameterMax,
            isPotentiallyHazardous: obj.is_potentially_hazardous_asteroid || false,
            absoluteMagnitude: obj.absolute_magnitude_h || 20,
            sizeComparison,
            hazardScore,
            impactEquivalent,
          });
        });
      });
    }

    // Sort by miss distance ascending (closest first)
    neoList.sort((a, b) => a.missDistanceKm - b.missDistanceKm);

    await cache.set(CACHE_KEY, neoList, { ex: CACHE_TTL });
    return neoList;

  } catch (err) {
    console.warn("NASA NEO API failed, returning demo dataset:", err);
    return getDemoAsteroids();
  }
}

function getSizeComparison(diameter: number): string {
  if (diameter < 10) return "Car-sized";
  if (diameter < 25) return "House-sized";
  if (diameter < 100) return "Ten-story building-sized";
  if (diameter < 300) return "Sports stadium-sized";
  if (diameter < 1000) return "Small island-sized";
  return "Mountain-sized";
}

function getImpactEquivalent(diameter: number): string {
  if (diameter < 25) return "Local airburst (Chelyabinsk-scale, window damage)";
  if (diameter < 100) return "Tunguska-scale regional devastation (flattened forests)";
  if (diameter < 500) return "City/Small country-scale cratering devastation";
  if (diameter < 1000) return "Continental impact devastation, tsunami risk";
  return "Global climate disruption, mass extinction risk";
}

function calculateHazardScore(missLd: number, diameter: number, isHazardous: boolean): number {
  if (missLd === 0) return 100;
  // Closer = higher score; larger = higher score
  const distancePenalty = Math.max(0, 100 - missLd * 10); // 10 LD maxes at 0
  const sizeBonus = Math.min(30, diameter / 10);
  const baseline = isHazardous ? 30 : 0;
  return Math.min(100, Math.round(baseline + distancePenalty * 0.5 + sizeBonus));
}

export function getDemoAsteroids(): NearEarthObject[] {
  const now = new Date();
  const d1 = new Date(now.getTime() + 86400000).toISOString().split("T")[0]!; // Tomorrow
  const d2 = new Date(now.getTime() + 86400000 * 3).toISOString().split("T")[0]!;
  const d3 = new Date(now.getTime() + 86400000 * 5).toISOString().split("T")[0]!;

  return [
    {
      id: "2024YR4",
      name: "2024 YR4",
      closeApproachDate: d1,
      closeApproachTime: "04:23",
      missDistanceKm: 268400,
      missDistanceLd: 0.7,
      velocityKms: 18.3,
      estimatedDiameterMinM: 35,
      estimatedDiameterMaxM: 80,
      isPotentiallyHazardous: true,
      absoluteMagnitude: 22.4,
      sizeComparison: "Ten-story building-sized",
      hazardScore: 78,
      impactEquivalent: "Tunguska-scale regional devastation (flattened forests)",
    },
    {
      id: "2026AB3",
      name: "2026 AB3",
      closeApproachDate: d2,
      closeApproachTime: "18:47",
      missDistanceKm: 1612000,
      missDistanceLd: 4.2,
      velocityKms: 12.1,
      estimatedDiameterMinM: 140,
      estimatedDiameterMaxM: 310,
      isPotentiallyHazardous: true,
      absoluteMagnitude: 20.1,
      sizeComparison: "Sports stadium-sized",
      hazardScore: 61,
      impactEquivalent: "City/Small country-scale cratering devastation",
    },
    {
      id: "2018XB",
      name: "2018 XB",
      closeApproachDate: d3,
      closeApproachTime: "11:15",
      missDistanceKm: 3456000,
      missDistanceLd: 9.0,
      velocityKms: 22.4,
      estimatedDiameterMinM: 12,
      estimatedDiameterMaxM: 27,
      isPotentiallyHazardous: false,
      absoluteMagnitude: 25.6,
      sizeComparison: "House-sized",
      hazardScore: 23,
      impactEquivalent: "Local airburst (Chelyabinsk-scale, window damage)",
    },
  ];
}
