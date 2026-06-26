import { NextResponse } from "next/server";
import { fetchConstellations } from "@/services/constellation.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const lat = Number(url.searchParams.get("lat") ?? "22.8067");
    const lng = Number(url.searchParams.get("lng") ?? "86.2029");

    const constellations = await fetchConstellations(lat, lng);
    return NextResponse.json(constellations);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch constellations", message: error.message },
      { status: 500 }
    );
  }
}
