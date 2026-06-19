import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const tournamentId = searchParams.get("tournamentId");

    const client = await clientPromise;
    const db = client.db("elitelobby");

    let query: Record<string, string> = {};
    if (userId) query.userId = userId;
    if (tournamentId) query.tournamentId = tournamentId;

    const registrations = await db.collection("registrations")
      .find(query)
      .toArray();

    return NextResponse.json(registrations);
  } catch (err) {
    console.error("Failed to fetch registrations:", err);
    return NextResponse.json({ error: "Failed to fetch registrations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, username, gameUid, tournamentId, tournamentTitle, slotLabel, stake } = body;

    if (!userId || !tournamentId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const existing = await db.collection("registrations").findOne({ userId, tournamentId });
    if (existing) {
      return NextResponse.json({ error: "Already registered for this tournament" }, { status: 400 });
    }

    const registration = {
      userId,
      username: username || "Player",
      gameUid: gameUid || "",
      tournamentId,
      tournamentTitle,
      slotLabel: slotLabel || "",
      stake: Number(stake || 0),
      registeredAt: new Date().toISOString(),
    };

    await db.collection("registrations").insertOne(registration);

    return NextResponse.json({ success: true, registration });
  } catch (err) {
    console.error("Failed to register for tournament:", err);
    return NextResponse.json({ error: "Failed to register" }, { status: 500 });
  }
}
