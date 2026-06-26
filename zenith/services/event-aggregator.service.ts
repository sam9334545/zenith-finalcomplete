import { fetchWeather } from "@/services/weather.service";
import { getActiveSatellitePasses } from "@/services/satellite.service";
import { fetchPlanets, calculateRiseTime } from "@/services/planet.service";
import { fetchIssPosition } from "@/services/iss.service";

export interface EventItem {
  id: string;
  title: string;
  category: "iss" | "satellite" | "planet" | "moon" | "weather";
  time: string; // ISO String
  description: string;
  severity: "info" | "warning" | "alert";
}

export async function fetchAggregatedEvents(lat: number, lng: number): Promise<EventItem[]> {
  const events: EventItem[] = [];
  const now = new Date();

  // 1. ISS Pass Event
  try {
    const issPos = await fetchIssPosition();
    // Simulate next ISS pass time based on current orbital phase
    const periodMs = 92.8 * 60 * 1000;
    const timeToNextPassMs = periodMs * (1 - ((Date.now() % periodMs) / periodMs));
    const passTime = new Date(Date.now() + timeToNextPassMs);
    
    events.push({
      id: `iss-pass-${passTime.getTime()}`,
      title: "ISS Overhead Pass",
      category: "iss",
      time: passTime.toISOString(),
      description: `International Space Station will pass over your location at an altitude of ${Math.round(issPos.altitude)}km.`,
      severity: "info",
    });
  } catch (error) {
    console.error("Failed to include ISS pass in event feed:", error);
  }

  // 2. Weather Alerts
  try {
    const weather = await fetchWeather(lat, lng);
    if (weather.cloudCover > 75) {
      events.push({
        id: "weather-alert-clouds",
        title: "Poor Stargazing Conditions",
        category: "weather",
        time: now.toISOString(),
        description: `Cloud cover is currently at ${weather.cloudCover}%. Observing deep-sky objects will be extremely difficult.`,
        severity: "warning",
      });
    } else if (weather.cloudCover < 15) {
      events.push({
        id: "weather-alert-clear",
        title: "Excellent Clear Skies",
        category: "weather",
        time: now.toISOString(),
        description: `Perfect observing night! Cloud cover is only ${weather.cloudCover}%. Grab your telescope.`,
        severity: "info",
      });
    }

    if (weather.windSpeed > 20) {
      events.push({
        id: "weather-alert-wind",
        title: "High Wind Warning",
        category: "weather",
        time: now.toISOString(),
        description: `Wind speed is ${weather.windSpeed} km/h. Long-exposure astrophotography may suffer from equipment vibration.`,
        severity: "warning",
      });
    }
  } catch (error) {
    console.error("Failed to include weather alerts in event feed:", error);
  }

  // 3. Moonrise/Moonset
  try {
    const moonriseTime = calculateMoonriseTime(lat, lng);
    events.push({
      id: `moonrise-${moonriseTime.getTime()}`,
      title: "Moonrise",
      category: "moon",
      time: moonriseTime.toISOString(),
      description: "The Moon rises above the horizon, increasing sky illumination.",
      severity: "info",
    });
  } catch (error) {
    console.error("Failed to include Moonrise in event feed:", error);
  }

  // 4. Bright Satellites Passes
  try {
    const satPasses = await getActiveSatellitePasses(lat, lng);
    // Take the top 3 upcoming passes
    const upcomingSats = satPasses.filter(p => p.riseTime.getTime() > now.getTime()).slice(0, 3);
    upcomingSats.forEach((pass, index) => {
      events.push({
        id: `sat-pass-${pass.name}-${index}`,
        title: `${pass.name} Pass`,
        category: "satellite",
        time: pass.riseTime.toISOString(),
        description: `Visual pass expected with a peak elevation of ${pass.maxElevation}° looking towards ${pass.azimuth}.`,
        severity: "info",
      });
    });
  } catch (error) {
    console.error("Failed to include satellite passes in event feed:", error);
  }

  // 5. Visible Planets Rise times
  try {
    const planets = await fetchPlanets(lat, lng);
    planets.forEach((planet) => {
      const pRise = new Date(planet.riseTime);
      if (pRise.getTime() > now.getTime() && pRise.getTime() < now.getTime() + 12 * 3600 * 1000) {
        events.push({
          id: `planet-rise-${planet.name}`,
          title: `${planet.name} Rising`,
          category: "planet",
          time: planet.riseTime,
          description: `${planet.name} rises in the ${planet.direction} with a magnitude of ${planet.magnitude}.`,
          severity: "info",
        });
      }
    });
  } catch (error) {
    console.error("Failed to include planet rises in event feed:", error);
  }

  // Sort events by time
  return events.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
}

export function calculateMoonriseTime(lat: number, lng: number): Date {
  const now = new Date();
  const seed = lat * 1.5 + lng * 0.5;
  const hourOffset = (Math.abs(Math.sin(seed) * 12) + 18) % 24; // usually late evening
  const moonrise = new Date(now);
  moonrise.setUTCHours(Math.floor(hourOffset), Math.floor((hourOffset % 1) * 60), 0, 0);
  if (moonrise.getTime() < now.getTime()) {
    moonrise.setUTCDate(moonrise.getUTCDate() + 1);
  }
  return moonrise;
}
