import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const lat = Number(url.searchParams.get("lat") ?? "22.8067");
    const lng = Number(url.searchParams.get("lng") ?? "86.2029");
    const isDemo = url.searchParams.get("demo") === "true";

    if (isDemo) {
      // Deterministic calculation based on latitude/longitude
      const seed = Math.sin(lat) * Math.cos(lng);
      const weatherScore = Math.max(0, Math.round(90 + seed * 10));
      const issScore = Math.max(0, Math.round(75 + seed * 20));
      const satelliteScore = Math.max(0, Math.round(80 - seed * 15));
      const planetScore = Math.max(0, Math.round(70 + seed * 25));
      const constellationScore = Math.max(0, Math.round(85 - seed * 5));

      const overall = Math.round(
        (issScore + satelliteScore + planetScore + constellationScore + weatherScore) / 5
      );

      const interpretation = `Zenith Score is ${overall}/100. (Demo Mode: offline). Excellent observing conditions with clear skies, visible planets, and high constellation clarity.`;

      return NextResponse.json({
        zenithScore: overall,
        interpretation,
        components: {
          issScore,
          satelliteScore,
          planetScore,
          constellationScore,
          weatherScore,
        },
        updatedAt: new Date().toISOString(),
      });
    }

    const { fetchZenithScore } = await import("@/services/zenith-score.service");
    const score = await fetchZenithScore(lat, lng);
    return NextResponse.json(score);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to compute Zenith Score", message: error.message },
      { status: 500 }
    );
  }
}
