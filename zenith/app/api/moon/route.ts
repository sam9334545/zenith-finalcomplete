import { NextResponse } from "next/server";

export const runtime = "edge";
export const revalidate = 3600; // 1 hour cache

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat") ?? "22.8");
  const lng = parseFloat(searchParams.get("lng") ?? "86.2");

  const now = new Date();

  // Calculate moon phase
  // Known new moon: Jan 11, 2026 12:00:00 UTC
  const refNewMoon = new Date("2026-01-11T12:00:00Z").getTime();
  const daysSinceNewMoon = (Date.now() - refNewMoon) / (1000 * 60 * 60 * 24);
  const phase = (daysSinceNewMoon % 29.53059) / 29.53059;
  const illumination = 0.5 * (1 - Math.cos(phase * 2 * Math.PI)); // 0 to 1

  // Moon phase names
  let phaseName = "";
  if (phase < 0.03 || phase > 0.97) phaseName = "New Moon";
  else if (phase < 0.22) phaseName = "Waxing Crescent";
  else if (phase < 0.28) phaseName = "First Quarter";
  else if (phase < 0.47) phaseName = "Waxing Gibbous";
  else if (phase < 0.53) phaseName = "Full Moon";
  else if (phase < 0.72) phaseName = "Waning Gibbous";
  else if (phase < 0.78) phaseName = "Third Quarter";
  else phaseName = "Waning Crescent";

  // Countdown to full/new moon
  const daysToNextFull = phase <= 0.5 ? (0.5 - phase) * 29.53059 : (1.5 - phase) * 29.53059;
  const daysToNextNew = phase === 0 ? 29.53059 : (1.0 - phase) * 29.53059;

  // Moon altitude and azimuth simulation
  const seedMoon = lat + lng + Date.now() / 7200000;
  const moonAlt = Math.sin(seedMoon) * 50;
  const moonAz = (((seedMoon * 15) % 360) + 360) % 360;

  // Impact score on stargazing: 10 is best (dark sky, no moon), 0 is worst (full moon above horizon)
  let observationImpact = (1 - illumination) * 10;
  if (moonAlt < 0) {
    observationImpact = Math.min(10, observationImpact + illumination * 5);
  }

  // Rise/set times
  const riseTime = new Date(now);
  const riseOffset = (Math.abs(Math.sin(lat - lng) * 12) + 6) % 24;
  riseTime.setUTCHours(Math.floor(riseOffset), Math.floor((riseOffset % 1) * 60), 0, 0);

  const setTime = new Date(riseTime);
  setTime.setUTCHours(setTime.getUTCHours() + 12);

  return NextResponse.json({
    phase: Math.round(phase * 100) / 100,
    illumination: Math.round(illumination * 100),
    phaseName,
    observationImpact: Math.round(observationImpact * 10) / 10,
    riseTime: riseTime.toISOString(),
    setTime: setTime.toISOString(),
    altitude: Math.round(moonAlt * 10) / 10,
    azimuth: Math.round(moonAz * 10) / 10,
    nextFullMoon: new Date(Date.now() + daysToNextFull * 24 * 3600 * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    }),
    nextNewMoon: new Date(Date.now() + daysToNextNew * 24 * 3600 * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    }),
    distanceKm: Math.round(363104 + (405696 - 363104) * (0.5 * (1 + Math.sin(Date.now() / 240000000)))),
    updatedAt: now.toISOString(),
  });
}
