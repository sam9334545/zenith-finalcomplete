import { NextResponse } from "next/server";
import { fetchAsteroids, getDemoAsteroids } from "@/services/asteroid.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const days = parseInt(url.searchParams.get("days") || "7");
    const isDemo = url.searchParams.get("demo") === "true";

    if (isDemo) {
      return NextResponse.json(getDemoAsteroids());
    }

    const data = await fetchAsteroids(days);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch asteroids", message: error.message },
      { status: 500 }
    );
  }
}
