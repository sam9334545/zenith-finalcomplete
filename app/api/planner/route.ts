import { NextResponse } from "next/server";
import { generateObservationPlan, generateICSContent } from "@/services/planner.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const lat = parseFloat(body.lat);
    const lng = parseFloat(body.lng);
    const targets = body.targets || ["iss", "jupiter", "perseids", "milkyway"];

    const parsedLat = isNaN(lat) ? 22.8067 : lat;
    const parsedLng = isNaN(lng) ? 86.2029 : lng;

    const data = await generateObservationPlan(parsedLat, parsedLng, targets);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to generate observation plan", message: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const lat = parseFloat(url.searchParams.get("lat") || "");
    const lng = parseFloat(url.searchParams.get("lng") || "");
    const exportIcs = url.searchParams.get("export") === "ics";
    const targetsStr = url.searchParams.get("targets") || "iss,jupiter,perseids,milkyway";
    const targets = targetsStr.split(",");

    const parsedLat = isNaN(lat) ? 22.8067 : lat;
    const parsedLng = isNaN(lng) ? 86.2029 : lng;

    const data = await generateObservationPlan(parsedLat, parsedLng, targets);

    if (exportIcs) {
      const icsString = generateICSContent(data);
      return new Response(icsString, {
        headers: {
          "Content-Type": "text/calendar",
          "Content-Disposition": 'attachment; filename="zenith-sky-schedule.ics"',
        },
      });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to query observation plan", message: error.message },
      { status: 500 }
    );
  }
}
