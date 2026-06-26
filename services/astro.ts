import { calculateMoonriseTime } from "@/services/event-aggregator.service";
import { getCelestialRiseTimes, getAnalyticalPlanets } from "@/services/planet.service";
import { getActiveSatellitePasses } from "@/services/satellite.service";

export { getCelestialRiseTimes, getActiveSatellitePasses, getAnalyticalPlanets as getVisiblePlanets };

export async function getMoonriseTime(lat: number, lng: number): Promise<Date> {
  return calculateMoonriseTime(lat, lng);
}
