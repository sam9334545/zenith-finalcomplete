import { fetchWeather } from "@/services/weather";

export interface ZenithScoreData {
  zenithScore: number;
  interpretation: string;
  components: {
    issScore: number;
    satelliteScore: number;
    planetScore: number;
    constellationScore: number;
    weatherScore: number;
  };
  updatedAt: string;
}

function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

function scoreFromCloudCover(cloudCover: number) {
  if (cloudCover <= 10) return 100;
  if (cloudCover <= 30) return 80;
  if (cloudCover <= 50) return 60;
  if (cloudCover <= 70) return 40;
  return 20;
}

export async function fetchZenithScore(lat: number, lng: number): Promise<ZenithScoreData> {
  const weather = await fetchWeather(lat, lng);

  const issScore = 90;
  const satelliteScore = 80;
  const planetScore = 75;
  const constellationScore = 70;
  const weatherScore = scoreFromCloudCover(weather.cloudCover);

  const overall = Math.round(
    (issScore + satelliteScore + planetScore + constellationScore + weatherScore) / 5,
  );

  const interpretation = overall >= 80
    ? "Clear skies and a high Zenith Score"
    : overall >= 60
      ? "Good observing conditions"
      : overall >= 40
        ? "Expect some clouds"
        : "Poor visibility — clouds likely";

  return {
    zenithScore: clamp(overall),
    interpretation,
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
