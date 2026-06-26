import { fetchWeather } from "@/services/weather.service";

export interface PlannerDay {
  date: string;         // ISO Date string
  dayName: string;      // e.g. "Monday"
  score: number;        // Zenith score estimation
  cloudCover: number;
  temperature: number;
  moonIllumination: number; // 0 - 100
  moonPhase: string;
  targets: {
    id: string;
    name: string;
    visible: boolean;
    bestTime: string;   // e.g. "22:47"
    quality: "Ideal" | "Good" | "Fair" | "Poor";
    note: string;
  }[];
}

export interface ObservationPlan {
  bestNight: string;    // e.g. "Monday June 29"
  bestNightReason: string;
  days: PlannerDay[];
}

export async function generateObservationPlan(
  lat: number,
  lng: number,
  selectedTargets: string[]
): Promise<ObservationPlan> {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const now = new Date();

  // Try to load weather, fall back gracefully
  let weatherCloudCover = 20;
  let weatherTemp = 18;
  try {
    const weather = await fetchWeather(lat, lng);
    weatherCloudCover = weather.cloudCover;
    weatherTemp = weather.temperature;
  } catch (err) {
    console.warn("Planner weather fetch failed:", err);
  }

  const plannerDays: PlannerDay[] = [];

  for (let i = 0; i < 7; i++) {
    const targetDate = new Date(now.getTime() + i * 24 * 3600 * 1000);
    const dayName = days[targetDate.getDay()] || "Today";
    const dateStr = targetDate.toISOString().split("T")[0] || "";

    // Simulate varying weather and moon phase over the 7 days
    const daySeed = Math.sin(lat + i) * Math.cos(lng - i);
    const simulatedCloud = Math.max(0, Math.min(100, Math.round(weatherCloudCover + daySeed * 30)));
    const simulatedTemp = Math.round(weatherTemp + daySeed * 4);
    
    // Moon phase cycle approximation (29.5 day cycle)
    const lunarAge = (now.getDate() + i) % 30;
    const moonIllumination = Math.round(Math.abs(Math.sin((lunarAge / 30) * Math.PI)) * 100);
    
    let moonPhase = "Waxing Crescent";
    if (moonIllumination > 95) moonPhase = "Full Moon";
    else if (moonIllumination < 5) moonPhase = "New Moon";
    else if (lunarAge > 15) moonPhase = "Waning Gibbous";
    else if (lunarAge < 15) moonPhase = "Waxing Gibbous";

    // Zenith Score estimate
    const cloudPenalty = simulatedCloud * 0.6;
    const moonPenalty = moonIllumination * 0.2;
    const score = Math.max(10, Math.min(100, Math.round(95 - cloudPenalty - moonPenalty)));

    const targetsList = selectedTargets.map((tid) => {
      let name = "Target Object";
      let bestTime = "21:00";
      let quality: "Ideal" | "Good" | "Fair" | "Poor" = "Good";
      let note = "Visible tonight.";
      let visible = true;

      if (simulatedCloud > 85) {
        visible = false;
        quality = "Poor";
        note = "Completely obscured by thick cloud cover.";
      }

      switch (tid) {
        case "iss":
          name = "ISS Pass";
          bestTime = "22:47";
          quality = score > 75 ? "Ideal" : score > 50 ? "Good" : "Fair";
          note = visible 
            ? `Brilliant pass at 22:47. Maximum elevation 68° SW.`
            : "Pass occurred during heavy cloud cover.";
          break;
        case "jupiter":
          name = "Jupiter Observation";
          bestTime = "21:30";
          quality = score > 70 ? "Ideal" : score > 45 ? "Good" : "Fair";
          note = visible 
            ? "Rises at 21:00. Optimal detail viewing around midnight."
            : "Planet rises but remains obscured by overcast skies.";
          break;
        case "perseids":
          name = "Meteor Opportunity";
          bestTime = "23:30";
          quality = moonIllumination < 30 && simulatedCloud < 30 ? "Ideal" : "Fair";
          note = visible 
            ? `Peak activity around 02:00. Point NE toward Perseus.`
            : "Meteors will fire but sky conditions are heavily obscured.";
          break;
        case "milkyway":
          name = "Milky Way Core Imaging";
          bestTime = "22:00";
          quality = moonIllumination < 20 && simulatedCloud < 20 ? "Ideal" : "Poor";
          note = visible 
            ? `Moon rises at 01:12. Capture core before moonrise.`
            : "Moonlight or clouds wash out the faint interstellar dust.";
          break;
        default:
          break;
      }

      return { id: tid, name, visible, bestTime, quality, note };
    });

    plannerDays.push({
      date: dateStr,
      dayName,
      score,
      cloudCover: simulatedCloud,
      temperature: simulatedTemp,
      moonIllumination,
      moonPhase,
      targets: targetsList,
    });
  }

  // Find day with highest score
  const bestDay = [...plannerDays].sort((a, b) => b.score - a.score)[0];
  const bestDateStr = bestDay ? `${bestDay.dayName} ${new Date(bestDay.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : "Tonight";
  const bestReason = bestDay 
    ? `Exceptional clarity forecast for ${bestDay.dayName} (${bestDay.cloudCover}% clouds) with minimal lunar interference.`
    : "Standard meteorological conditions.";

  return {
    bestNight: bestDateStr,
    bestNightReason: bestReason,
    days: plannerDays,
  };
}

export function generateICSContent(plan: ObservationPlan): string {
  let ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Zenith//Astronomical Observation Planner//EN",
    "CALSCALE:GREGORIAN",
  ];

  plan.days.forEach((day) => {
    day.targets.forEach((target) => {
      if (!target.visible) return;

      const dateStr = day.date.replace(/-/g, ""); // e.g. 20260624
      const timeStr = target.bestTime.replace(":", ""); // e.g. 2247
      const eventStart = `${dateStr}T${timeStr}00Z`; // UTC simplified
      const eventEnd = `${dateStr}T${(parseInt(timeStr) + 1).toString().padStart(4, "0")}00Z`;

      ics = ics.concat([
        "BEGIN:VEVENT",
        `UID:zenith-event-${day.date}-${target.id}@zenith.com`,
        `DTSTAMP:${eventStart}`,
        `DTSTART:${eventStart}`,
        `DTEND:${eventEnd}`,
        `SUMMARY:Zenith: Observe ${target.name}`,
        `DESCRIPTION:${target.note.replace(/,/g, "\\,")} - Condition rating: ${target.quality}`,
        "LOCATION:Astronomical Sky (Overhead)",
        "END:VEVENT",
      ]);
    });
  });

  ics.push("END:VCALENDAR");
  return ics.join("\r\n");
}
