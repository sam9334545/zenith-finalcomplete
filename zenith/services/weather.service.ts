import { fetchWithTimeout } from "@/lib/api/fetcher";
import { type WeatherData } from "@/types/weather.types";

export async function fetchWeather(lat: number, lng: number): Promise<WeatherData> {
  const endpoint = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=cloudcover,temperature_2m,precipitation,wind_speed_10m&current_weather=true&timezone=UTC`;
  
  try {
    const response = await fetchWithTimeout(endpoint, { timeout: 8000 });

    if (!response.ok) {
      throw new Error(`Open-Meteo API returned status ${response.status}`);
    }

    const data = await response.json();
    return {
      temperature: data.current_weather?.temperature ?? 18.5,
      cloudCover: data.hourly?.cloudcover?.[0] ?? 15,
      windSpeed: data.current_weather?.windspeed ?? 8.2,
      precipitation: data.hourly?.precipitation?.[0] ?? 0,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.warn("Failed to load weather from Open-Meteo, utilizing astronomical fallback:", error);
    
    // Deterministic mock weather based on lat/lng so it is stable for Demo Mode
    const seed = Math.sin(lat) * Math.cos(lng);
    const temperature = Math.round(15 + seed * 12);
    const cloudCover = Math.max(0, Math.round(40 + seed * 50));
    const windSpeed = Math.round(10 + seed * 8);
    const precipitation = cloudCover > 80 ? 2.5 : 0.0;
    
    return {
      temperature,
      cloudCover,
      windSpeed,
      precipitation,
      updatedAt: new Date().toISOString(),
    };
  }
}
