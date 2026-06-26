import { NextResponse } from "next/server";
import { fetchDeepSpaceMissions, getDemoDeepSpaceMissions } from "@/services/deep-space.service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const isDemo = url.searchParams.get("demo") === "true";
    const timeParam = url.searchParams.get("t");
    const nowMs = timeParam ? Number(timeParam) : undefined;

    if (isDemo) {
      return NextResponse.json(getDemoDeepSpaceMissions());
    }

    const data = await fetchDeepSpaceMissions(nowMs);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to fetch deep space missions", message: error.message },
      { status: 500 }
    );
  }
}
