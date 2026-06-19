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

    // Fetch user profile to get wallet balance
    const profile = await db.collection("profiles").findOne({ userId });
    const balance = profile?.walletBalance !== undefined ? profile.walletBalance : 1000;
    const transactions = await db.collection("transactions")
      .find({ userId })
      .sort({ created_at: -1 })
      .toArray();

    return NextResponse.json({ balance, transactions });
  } catch (err) {
    console.error("Failed to fetch wallet from MongoDB:", err);
    return NextResponse.json({ error: "Failed to fetch wallet data" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, type, amount, status, note } = body;

    if (!userId || !type || amount === undefined || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    // Insert transaction
    const tx = {
      id: `tx-${Date.now()}`,
      userId,
      type,
      amount: Number(amount),
      status,
      note,
      created_at: new Date().toISOString(),
    };
    await db.collection("transactions").insertOne(tx);

    // Update user profile balance atomically
    const updateResult = await db.collection("profiles").findOneAndUpdate(
      { userId },
      {
        $inc: { walletBalance: Number(amount) },
        $setOnInsert: {
          inGameName: "",
          uid: "",
          game: "Free Fire",
          verificationStatus: "unverified",
          verificationScreenshot: null,
          status: "active",
          updatedAt: new Date().toISOString(),
        }
      },
      { upsert: true, returnDocument: "after" }
    );

    const newBalance = updateResult ? (updateResult.walletBalance ?? 1000) : 1000;

    return NextResponse.json({ success: true, balance: newBalance });
  } catch (err) {
    console.error("Failed to update wallet in MongoDB:", err);
    return NextResponse.json({ error: "Failed to update wallet data" }, { status: 500 });
  }
}
