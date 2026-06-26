import { NextResponse } from "next/server";
import { getDb, isDbConfigured } from "@/lib/db/db";
import { locations } from "@/lib/db/schema";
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
    const db = getDb();
    const userId = await getUserId();
    const data = await db.select().from(locations).where(eq(locations.userId, userId));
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
    
    const newLocation = await db.insert(locations).values({
      userId,
      name: body.name,
      lat: parseFloat(body.lat),
      lng: parseFloat(body.lng),
      timezone: body.timezone || "Asia/Kolkata",
    }).returning();
    
    return NextResponse.json({ success: true, data: newLocation[0] });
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
    const name = url.searchParams.get("name");
    if (!name) {
      return NextResponse.json({ success: false, error: "Missing name parameter" }, { status: 400 });
    }
    const userId = await getUserId();
    const db = getDb();
    
    await db.delete(locations).where(
      and(
        eq(locations.userId, userId),
        eq(locations.name, name)
      )
    );
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
