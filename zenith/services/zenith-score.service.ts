import { fetchWeather } from "@/services/weather.service";
import { getActiveSatellitePasses, fetchSatellites } from "@/services/satellite.service";
import { fetchPlanets } from "@/services/planet.service";
import { fetchConstellations } from "@/services/constellation.service";
import { fetchIssPosition } from "@/services/iss.service";
import { type ZenithScoreData } from "@/types/zenith-score.types";

function getBortleClass(lat: number, lng: number): number {
  // Distance to Hanle, Ladakh (known premium dark sky observatory)
  const dHanle = Math.sqrt((lat - 32.78) ** 2 + (lng - 78.96) ** 2);
  if (dHanle < 1.0) return 2;

  // Distance to Jamshedpur
  const dJsr = Math.sqrt((lat - 22.81) ** 2 + (lng - 86.20) ** 2);
  if (dJsr < 0.1) return 6;
  if (dJsr < 0.5) return 5;

  // Distance to NYC
  const dNyc = Math.sqrt((lat - 40.71) ** 2 + (lng - (-74.01)) ** 2);
  if (dNyc < 0.2) return 9;
  if (dNyc < 0.8) return 8;

  // Default: compute a deterministic Bortle score between 3 and 7 based on lat/lng coordinate patterns
  const val = Math.sin(lat * 0.15) * Math.cos(lng * 0.15);
  return Math.round(5 + val * 2); // 3 to 7
}

async function fetchKpIndex(): Promise<number> {
  try {
    const res = await fetch("https://services.swpc.noaa.gov/json/planetary_k_index_1m.json");
    if (!res.ok) throw new Error();
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      const recent = data[data.length - 1];
      return parseFloat(recent.kp_index ?? recent[1] ?? 1.3);
    }
  } catch {
    // Quiet fallback
  }
  return 1.3;
}

function getMeteorScore(lat: number, lng: number, date: Date = new Date()): number {
  const month = date.getUTCMonth() + 1; // 1-12
  const day = date.getUTCDate();

  // Peak days for major showers
  const showers = [
    { name: "Quadrantids", m: 1, d: 3 },
    { name: "Lyrids", m: 4, d: 22 },
    { name: "Eta Aquarids", m: 5, d: 5 },
    { name: "Perseids", m: 8, d: 12 },
    { name: "Orionids", m: 10, d: 21 },
    { name: "Leonids", m: 11, d: 17 },
    { name: "Geminids", m: 12, d: 14 }
  ];

  let MET = 0.5; // base score
  for (const s of showers) {
    const sDate = new Date(date.getUTCFullYear(), s.m - 1, s.d);
    const diffDays = Math.abs((date.getTime() - sDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 1) {
      MET = 3.0; // peak night
      break;
    } else if (diffDays <= 3) {
      MET = 1.5; // near peak
      break;
    }
  }
  return MET;
}

export async function fetchZenithScore(lat: number, lng: number): Promise<ZenithScoreData> {
  const now = new Date();

  // 1. Weather Score (max 12)
  let weatherScore = 10;
  let weather = { cloudCover: 15, windSpeed: 8.2, precipitation: 0 };
  try {
    weather = await fetchWeather(lat, lng);
    const clearFraction = (100 - weather.cloudCover) / 100;
    weatherScore = clearFraction * 12;
    if (weather.precipitation > 0) {
      weatherScore = 0;
    }
  } catch (err) {
    console.error("Error computing weather component:", err);
  }

  // 2. ISS Visibility Score (max 15)
  let issScore = 3;
  let issElevation = 0;
  let issVisible = false;
  try {
    const iss = await fetchIssPosition();
    const d = Math.sqrt((iss.latitude - lat) ** 2 + (iss.longitude - lng) ** 2);
    if (d < 25) {
      issElevation = Math.max(0, 90 - d * 3.6);
      issVisible = issElevation > 10 && iss.visibility !== "eclipsed";
    }

    if (issVisible) {
      const issMagnitude = -1.5 - (issElevation - 10) / 80 * 4.4;
      if (issMagnitude < -2) issScore = 15;
      else if (issMagnitude < 0) issScore = 12;
      else if (issMagnitude < 2) issScore = 9;
      else issScore = 6;
    } else {
      // Check simulated upcoming passes minutes based on coordinates
      const seed = Math.abs(Math.sin(lat + lng) * 100);
      const minutesToNextPass = (seed + Date.now() / 60000) % 240;
      if (minutesToNextPass < 60) issScore = 8;
      else if (minutesToNextPass < 120) issScore = 5;
      else if (minutesToNextPass < 360) issScore = 3;
      else issScore = 1;
    }
  } catch (err) {
    console.error("Error computing ISS component:", err);
  }

  // 3. Satellite Density Score (max 8)
  let satelliteScore = 5;
  let satsInRange = 25;
  try {
    const satellites = await fetchSatellites();
    const count = satellites.filter(
      (s) => Math.sqrt((s.lat - lat) ** 2 + (s.lng - lng) ** 2) < 30
    ).length;
    satsInRange = count;
    satelliteScore = Math.min(8, count / 8);
  } catch (err) {
    console.error("Error computing satellite component:", err);
  }

  // 4. Brightness Score (MAG, max 7)
  let brightnessScore = 3.5;
  try {
    const satellites = await fetchSatellites();
    const brightSats = satellites.filter((s) => {
      const isOverhead = Math.sqrt((s.lat - lat) ** 2 + (s.lng - lng) ** 2) < 30;
      if (!isOverhead) return false;
      const mag = 1.5 + (parseInt(s.id, 10) % 50) / 10;
      return mag < 4;
    }).length;
    brightnessScore = Math.min(7, brightSats * 1.4);
  } catch (err) {
    console.error("Error computing brightness component:", err);
  }

  // 5. Planet Visibility Score (max 15)
  let planetScore = 8;
  try {
    const planets = await fetchPlanets(lat, lng);
    let points = 0;
    planets.forEach((p) => {
      const seed = p.name.charCodeAt(0) + lat + lng;
      // Simulated planet altitude above horizon
      const alt = Math.max(-90, Math.min(90, Math.sin(seed + Date.now() / 3600000) * 90));
      if (alt > 15) {
        if (p.magnitude < 0) points += 3;
        else if (p.magnitude < 2) points += 2;
        else if (p.magnitude < 4) points += 1;
      }
    });
    planetScore = Math.min(15, points);
  } catch (err) {
    console.error("Error computing planet component:", err);
  }

  // 6. Constellation Quality Score (max 8)
  let constellationScore = 6;
  try {
    const constellations = await fetchConstellations(lat, lng);
    const avgScore = constellations.reduce((sum, c) => sum + c.visibilityScore, 0) / constellations.length;
    constellationScore = (avgScore / 100) * 8;
  } catch (err) {
    console.error("Error computing constellation component:", err);
  }

  // 7. Moon Phase Score (max 10)
  // Synodic period ~29.53 days. Reference new moon Jan 11, 2026.
  const refNewMoon = new Date("2026-01-11T12:00:00Z").getTime();
  const daysSinceNewMoon = (Date.now() - refNewMoon) / (1000 * 60 * 60 * 24);
  const phase = (daysSinceNewMoon % 29.53059) / 29.53059;
  const illumination = 0.5 * (1 - Math.cos(phase * 2 * Math.PI)); // 0 to 1
  let moonScore = (1 - illumination) * 10;
  
  // If moon is below the horizon, we restore lost score points
  const seedMoon = lat + lng + Date.now() / 7200000;
  const moonAltitude = Math.sin(seedMoon) * 50; // simple mock moon altitude
  if (moonAltitude < 0) {
    moonScore = Math.min(10, moonScore + illumination * 5);
  }

  // 8. Light Pollution (Dark Sky) Score (max 10)
  const bortle = getBortleClass(lat, lng);
  const lightPollutionScore = Math.max(0, ((9 - bortle) / 8) * 10);

  // 9. Atmospheric Transparency (ATM, max 8)
  const humidity = 50 + Math.sin(lat * 0.5) * 30; // mock humidity
  const transparency = weather.cloudCover > 70 ? 1 : weather.cloudCover > 40 ? 2 : weather.cloudCover > 15 ? 3 : weather.windSpeed > 15 ? 4 : 5;
  const seeing = Math.max(0.5, Math.min(4.0, 1.5 + (weather.windSpeed / 10) + (humidity / 100)));
  const trans_score = ((transparency - 1) / 4) * 5; // 0-5
  const seeing_score = Math.max(0, ((3 - seeing) / 3) * 3); // 0-3
  const atmosphericScore = trans_score + seeing_score;

  // 10. Space Weather Score (max 4)
  let spaceWeatherScore = 0;
  try {
    const kp = await fetchKpIndex();
    if (kp >= 5) {
      const latAbs = Math.abs(lat);
      if (latAbs > 50) spaceWeatherScore = 4;
      else if (latAbs > 40) spaceWeatherScore = 3;
      else if (latAbs > 30) spaceWeatherScore = 2;
      else spaceWeatherScore = 1;
    } else if (kp >= 3) {
      const latAbs = Math.abs(lat);
      if (latAbs > 55) spaceWeatherScore = 2;
      else spaceWeatherScore = 1;
    }
  } catch (err) {
    console.error("Error computing space weather component:", err);
  }

  // 11. Meteor Shower Score (max 3)
  const meteorScore = getMeteorScore(lat, lng, now);

  // Overall Score Calculation (Sum of all 11 components)
  const overall = Math.round(
    weatherScore +
    issScore +
    satelliteScore +
    brightnessScore +
    planetScore +
    constellationScore +
    moonScore +
    lightPollutionScore +
    atmosphericScore +
    spaceWeatherScore +
    meteorScore
  );

  const clampScore = Math.min(100, Math.max(0, overall));

  let interpretation = "";
  if (clampScore >= 90) {
    interpretation = "Legendary stargazing night! Perfect atmospheric clarity and deep sky conditions.";
  } else if (clampScore >= 80) {
    interpretation = "Exceptional stargazing night. Outstanding clarity with minimal lunar interference.";
  } else if (clampScore >= 70) {
    interpretation = "Great conditions. Very good transparency, recommended for optical observation.";
  } else if (clampScore >= 60) {
    interpretation = "Good conditions. Standard sky viewing is clear, although some faint targets may be washed out.";
  } else if (clampScore >= 50) {
    interpretation = "Decent sky. Moderately useful for bright satellites, major constellations, and planets.";
  } else if (clampScore >= 40) {
    interpretation = "Fair viewing. Expect partial cloud cover or moderate light pollution limits.";
  } else if (clampScore >= 30) {
    interpretation = "Modest visibility. Highly limited, best for high-magnitude objects only.";
  } else {
    interpretation = "Poor observation conditions. Heavy cloud cover, precipitation, or extreme sky glow.";
  }

  return {
    zenithScore: clampScore,
    interpretation,
    components: {
      issScore: Math.round(issScore * 10) / 10,
      satelliteScore: Math.round(satelliteScore * 10) / 10,
      brightnessScore: Math.round(brightnessScore * 10) / 10,
      planetScore: Math.round(planetScore * 10) / 10,
      constellationScore: Math.round(constellationScore * 10) / 10,
      weatherScore: Math.round(weatherScore * 10) / 10,
      moonScore: Math.round(moonScore * 10) / 10,
      lightPollutionScore: Math.round(lightPollutionScore * 10) / 10,
      atmosphericScore: Math.round(atmosphericScore * 10) / 10,
      spaceWeatherScore: Math.round(spaceWeatherScore * 10) / 10,
      meteorScore: Math.round(meteorScore * 10) / 10,
    },
    updatedAt: now.toISOString(),
  };
}
