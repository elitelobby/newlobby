import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    const client = await clientPromise;
    const db = client.db("elitelobby");

    let query = {};
    if (userId) {
      query = { userId };
    }

    const submissions = await db.collection("results_submissions")
      .find(query)
      .sort({ submitted_at: -1 })
      .toArray();

    return NextResponse.json(submissions);
  } catch (err) {
    console.error("Failed to fetch results submissions:", err);
    return NextResponse.json({ error: "Failed to fetch results" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, userId, username, tournamentId, tournamentName, game, placement, kills, matchId, image, prizeAmount } = body;

    if (!id || !userId || !tournamentId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const submission = {
      id,
      userId,
      username: username || "Player",
      tournament_id: tournamentId,
      tournament_name: tournamentName || "Tournament",
      game: game || "Unknown",
      placement: Number(placement),
      kills: kills || "0",
      match_id: matchId || "",
      image: image || null,
      status: "pending",
      prize_eligible: Number(prizeAmount || 0),
      submitted_at: new Date().toISOString(),
    };

    await db.collection("results_submissions").insertOne(submission);

    return NextResponse.json({ success: true, submission });
  } catch (err) {
    console.error("Failed to submit match result:", err);
    return NextResponse.json({ error: "Failed to submit result" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status || !["approved", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const sub = await db.collection("results_submissions").findOne({ id });
    if (!sub) {
      return NextResponse.json({ error: "Result submission not found" }, { status: 404 });
    }

    if (sub.status !== "pending") {
      return NextResponse.json({ error: "Submission is already processed" }, { status: 400 });
    }

    await db.collection("results_submissions").updateOne(
      { id },
      { $set: { status, processedAt: new Date().toISOString() } }
    );

    if (status === "approved" && sub.prize_eligible > 0) {
      const amount = Number(sub.prize_eligible);

      const tx = {
        id: `tx-${Date.now()}`,
        userId: sub.userId,
        type: "winning",
        amount,
        status: "completed",
        note: `Tournament Winning - ${sub.tournament_name}`,
        created_at: new Date().toISOString(),
      };
      await db.collection("transactions").insertOne(tx);

      const profile = await db.collection("profiles").findOne({ userId: sub.userId });
      const currentBalance = profile?.walletBalance !== undefined ? profile.walletBalance : 1000;
      const newBalance = currentBalance + amount;

      await db.collection("profiles").updateOne(
        { userId: sub.userId },
        { $set: { walletBalance: newBalance } },
        { upsert: true }
      );

      const notif = {
        id: `notif-${Date.now()}`,
        userId: sub.userId,
        title: "Prize Credited! 🏆",
        message: `Your claimed placement of ${sub.placement} in ${sub.tournament_name} was approved! ₹${amount} prize credited.`,
        type: "prize_credited",
        read: false,
        dismissed: false,
        created_at: new Date().toISOString(),
      };
      await db.collection("notifications").insertOne(notif);
    } else if (status === "rejected") {
      const notif = {
        id: `notif-${Date.now()}`,
        userId: sub.userId,
        title: "Match Result Rejected ❌",
        message: `Your claimed placement in ${sub.tournament_name} was rejected. If you think this is a mistake, contact support.`,
        type: "deposit_rejected",
        read: false,
        dismissed: false,
        created_at: new Date().toISOString(),
      };
      await db.collection("notifications").insertOne(notif);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to process result submission:", err);
    return NextResponse.json({ error: "Failed to process result" }, { status: 500 });
  }
}
