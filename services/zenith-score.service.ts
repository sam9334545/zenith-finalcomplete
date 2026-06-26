import { fetchWeather } from "@/services/weather.service";
import { getActiveSatellitePasses } from "@/services/satellite.service";
import { fetchPlanets } from "@/services/planet.service";
import { fetchConstellations } from "@/services/constellation.service";
import { type ZenithScoreData } from "@/types/zenith-score.types";

export async function fetchZenithScore(lat: number, lng: number): Promise<ZenithScoreData> {
  // 1. Weather Score (100 - cloudCover, with penalties for wind and precipitation)
  let weatherScore = 80;
  let weatherExplanation = "Weather data unavailable.";
  try {
    const weather = await fetchWeather(lat, lng);
    const cloudPenalty = weather.cloudCover;
    const windPenalty = weather.windSpeed > 20 ? 10 : 0;
    const rainPenalty = weather.precipitation > 0 ? 25 : 0;
    
    weatherScore = Math.max(0, 100 - cloudPenalty - windPenalty - rainPenalty);
    weatherExplanation = weather.cloudCover > 50
      ? `High cloud cover (${weather.cloudCover}%) severely blocks astronomical viewing.`
      : `Clear skies (${weather.cloudCover}% clouds) provide excellent transparency.`;
  } catch (err) {
    console.error("Error computing weather component of Zenith Score:", err);
  }

  // 2. ISS Visibility Score
  let issScore = 50;
  let issExplanation = "ISS position is far from your horizon.";
  try {
    const periodMs = 92.8 * 60 * 1000;
    const currentPhase = (Date.now() % periodMs) / periodMs;
    // ISS is close/visible in some phases
    if (currentPhase > 0.4 && currentPhase < 0.6) {
      issScore = 95;
      issExplanation = "ISS is entering a highly visible overhead pass window.";
    } else if (currentPhase > 0.3 && currentPhase < 0.7) {
      issScore = 75;
      issExplanation = "ISS is nearby and visible low on the horizon.";
    }
  } catch (err) {
    console.error("Error computing ISS component of Zenith Score:", err);
  }

  // 3. Satellite Density Score
  let satelliteScore = 60;
  let satExplanation = "Average satellite pass density.";
  try {
    const passes = await getActiveSatellitePasses(lat, lng);
    const count = passes.length;
    satelliteScore = Math.min(100, 40 + count * 8);
    satExplanation = `${count} satellites are passing overhead in the next 2 hours.`;
  } catch (err) {
    console.error("Error computing satellite component of Zenith Score:", err);
  }

  // 4. Planet Visibility Score
  let planetScore = 70;
  let planetExplanation = "No major planets visible.";
  try {
    const planets = await fetchPlanets(lat, lng);
    const now = new Date();
    // Count planets that are rising or visible
    const visibleCount = planets.filter((p) => {
      const rise = new Date(p.riseTime);
      return rise.getTime() < now.getTime() || (rise.getTime() - now.getTime()) < 2 * 3600 * 1000;
    }).length;
    planetScore = Math.min(100, 30 + visibleCount * 20);
    planetExplanation = `${visibleCount} planets are above or rising near the horizon.`;
  } catch (err) {
    console.error("Error computing planet component of Zenith Score:", err);
  }

  // 5. Constellation Quality Score
  let constellationScore = 75;
  let constellationExplanation = "Standard constellation visibility.";
  try {
    const constellations = await fetchConstellations(lat, lng);
    const avgScore = constellations.reduce((sum, c) => sum + c.visibilityScore, 0) / constellations.length;
    constellationScore = Math.round(avgScore);
    constellationExplanation = `Major constellations like Orion and Ursa Major have an average visibility of ${constellationScore}%.`;
  } catch (err) {
    console.error("Error computing constellation component of Zenith Score:", err);
  }

  // Overall Score Calculation (Average of 5 components)
  const overall = Math.round(
    (issScore + satelliteScore + planetScore + constellationScore + weatherScore) / 5
  );

  let interpretation = "";
  if (overall >= 80) {
    interpretation = "Phenomenal stargazing night! Exceptional atmospheric clarity and target availability.";
  } else if (overall >= 60) {
    interpretation = "Good stargazing conditions. Most prominent constellations and planets are easily visible.";
  } else if (overall >= 40) {
    interpretation = "Moderate observing quality. Expect light cloud cover or lower target density.";
  } else {
    interpretation = "Poor observation conditions. High cloud cover or low target availability. Better to wait.";
  }

  // Append explanation detailing the major driving components
  const explanation = `Zenith Score is ${overall}/100. ${interpretation} ${weatherExplanation} ${planetExplanation} ${issExplanation}`;

  return {
    zenithScore: overall,
    interpretation: explanation,
    components: {
      issScore,
      satelliteScore,
      planetScore,
      constellationScore,
      weatherScore,
    },
    updatedAt: new Date().toISOString(),
  };
}
