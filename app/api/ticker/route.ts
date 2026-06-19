import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

// In-memory server-side cache for ticker announcements
let cachedAnnouncements: any = null;
let lastCacheTime = 0;
const CACHE_TTL = 10000; // 10 seconds

export async function GET(req: NextRequest) {
  try {
    const now = Date.now();
    if (cachedAnnouncements && (now - lastCacheTime < CACHE_TTL)) {
      return NextResponse.json(cachedAnnouncements, {
        headers: { "X-Cache": "HIT" }
      });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const announcements = await db.collection("ticker_announcements")
      .find({})
      .sort({ sentAt: -1 })
      .limit(20)
      .toArray();

    cachedAnnouncements = announcements;
    lastCacheTime = now;

    return NextResponse.json(announcements, {
      headers: { "X-Cache": "MISS" }
    });
  } catch (err) {
    console.error("Failed to fetch ticker announcements:", err);
    return NextResponse.json({ error: "Failed to fetch announcements" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, type } = body;

    if (!text || !type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const item = {
      id: `tick-${Date.now()}`,
      text: text.trim(),
      type,
      sentAt: new Date().toISOString(),
    };

    await db.collection("ticker_announcements").insertOne(item);

    // Invalidate in-memory cache
    cachedAnnouncements = null;

    return NextResponse.json({ success: true, item });
  } catch (err) {
    console.error("Failed to push ticker announcement:", err);
    return NextResponse.json({ error: "Failed to push announcement" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    await db.collection("ticker_announcements").deleteOne({ id });

    // Invalidate in-memory cache
    cachedAnnouncements = null;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to delete announcement:", err);
    return NextResponse.json({ error: "Failed to delete announcement" }, { status: 500 });
  }
}
