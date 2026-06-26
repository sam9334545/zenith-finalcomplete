import { NextResponse } from "next/server";
import { getDb, isDbConfigured } from "@/lib/db/db";
import { preferences } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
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
    return NextResponse.json({ success: false, data: null, message: "Database not configured" });
  }
  try {
    const userId = await getUserId();
    const db = getDb();
    const data = await db.select().from(preferences).where(eq(preferences.userId, userId));
    if (data.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          userId,
          units: "metric",
          minScore: 60,
          autoRotate: false,
        }
      });
    }
    return NextResponse.json({ success: true, data: data[0] });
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
    
    // Upsert preferences
    const existing = await db.select().from(preferences).where(eq(preferences.userId, userId));
    let updated;
    
    if (existing.length === 0) {
      updated = await db.insert(preferences).values({
        userId,
        units: body.units ?? "metric",
        minScore: body.minScore ?? 60,
        autoRotate: body.autoRotate ?? false,
      }).returning();
    } else {
      const current = existing[0]!;
      updated = await db.update(preferences).set({
        units: body.units ?? current.units,
        minScore: body.minScore ?? current.minScore,
        autoRotate: body.autoRotate ?? current.autoRotate,
        updatedAt: new Date(),
      }).where(eq(preferences.userId, userId)).returning();
    }
    
    return NextResponse.json({ success: true, data: updated[0] });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
