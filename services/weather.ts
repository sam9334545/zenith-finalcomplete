import { fetchWithTimeout } from "@/lib/api/fetcher";

export interface WeatherData {
  temperature: number;
  cloudCover: number;
  windSpeed: number;
  precipitation: number;
  updatedAt: string;
}

export async function fetchWeather(lat: number, lng: number): Promise<WeatherData> {
  const endpoint = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=cloudcover,temperature_2m,precipitation,wind_speed_10m&current_weather=true&timezone=UTC`;
  const response = await fetchWithTimeout(endpoint, { timeout: 8000 });

  if (!response.ok) {
    throw new Error("Failed to load weather data");
  }

  const data = await response.json();
  return {
    temperature: data.current_weather?.temperature ?? 0,
    cloudCover: data.hourly?.cloudcover?.[0] ?? 0,
    windSpeed: data.current_weather?.windspeed ?? 0,
    precipitation: data.hourly?.precipitation?.[0] ?? 0,
    updatedAt: new Date().toISOString(),
  };
}
