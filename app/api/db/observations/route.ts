import { NextResponse } from "next/server";
import { getDb, isDbConfigured } from "@/lib/db/db";
import { observations } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";

async function getUserId() {
  try {
    const session = await auth();
    return session.userId || "anonymous";
  } catch {
    return "anonymous";
  }
}

export async function GET() {
  if (!isDbConfigured) {
    return NextResponse.json({ success: false, data: [], message: "Database not configured" });
  }
  try {
    const userId = await getUserId();
    const db = getDb();
    const data = await db.select().from(observations).where(eq(observations.userId, userId));
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isDbConfigured) {
    return NextResponse.json({ success: false, message: "Database not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const userId = await getUserId();
    const db = getDb();
    
    const newObservation = await db.insert(observations).values({
      userId,
      targetId: body.targetId,
      targetName: body.targetName,
      notes: body.notes,
      observedAt: body.observedAt ? new Date(body.observedAt) : new Date(),
      locationName: body.locationName,
      lat: body.lat ? parseFloat(body.lat) : null,
      lng: body.lng ? parseFloat(body.lng) : null,
    }).returning();
    
    return NextResponse.json({ success: true, data: newObservation[0] });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isDbConfigured) {
    return NextResponse.json({ success: false, message: "Database not configured" }, { status: 503 });
  }
  try {
    const url = new URL(request.url);
    const id = parseInt(url.searchParams.get("id") || "", 10);
    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: "Missing or invalid id parameter" }, { status: 400 });
    }
    const userId = await getUserId();
    const db = getDb();
    
    await db.delete(observations).where(
      and(
        eq(observations.userId, userId),
        eq(observations.id, id)
      )
    );
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
