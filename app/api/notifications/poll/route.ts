import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "demo-user";

    // Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("elitelobby");

    // Fetch new notifications from the last 15 seconds to catch updates
    const fifteenSecondsAgo = new Date(Date.now() - 15000);

    const notifications = await db.collection("notifications")
      .find({
        userId: userId,
        created_at: { $gte: fifteenSecondsAgo },
        read: false
      })
      .toArray();

    return NextResponse.json({
      notifications: notifications.map((n) => ({
        type: n.type,
        title: n.title,
        message: n.message,
        meta: n.meta || {}
      }))
    });
  } catch {
    // If MongoDB is not configured or connection fails, degrade gracefully
    return NextResponse.json({ notifications: [] });
  }
}
