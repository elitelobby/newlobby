import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const notifications = await db.collection("notifications")
      .find({ userId, dismissed: { $ne: true } })
      .sort({ created_at: -1 })
      .toArray();

    return NextResponse.json(notifications);
  } catch (err) {
    console.error("Failed to fetch notifications:", err);
    return NextResponse.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, type, title, message, meta } = body;

    if (!userId || !type || !title || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const notif = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId,
      type,
      title,
      message,
      read: false,
      dismissed: false,
      meta: meta || {},
      created_at: new Date().toISOString(),
    };

    await db.collection("notifications").insertOne(notif);

    return NextResponse.json({ success: true, notif });
  } catch (err) {
    console.error("Failed to create notification:", err);
    return NextResponse.json({ error: "Failed to create notification" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, userId, action } = body;

    const client = await clientPromise;
    const db = client.db("elitelobby");

    if (action === "read" && id) {
      await db.collection("notifications").updateOne({ id }, { $set: { read: true } });
    } else if (action === "read_all" && userId) {
      await db.collection("notifications").updateMany({ userId }, { $set: { read: true } });
    } else if (action === "dismiss" && id) {
      await db.collection("notifications").updateOne({ id }, { $set: { dismissed: true } });
    } else if (action === "dismiss_all" && userId) {
      await db.collection("notifications").updateMany({ userId }, { $set: { dismissed: true } });
    } else {
      return NextResponse.json({ error: "Invalid action or parameters" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to update notification:", err);
    return NextResponse.json({ error: "Failed to update notification" }, { status: 500 });
  }
}
