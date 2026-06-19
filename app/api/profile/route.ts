import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const all = searchParams.get("all");

    const client = await clientPromise;
    const db = client.db("elitelobby");

    if (all === "true") {
      const profiles = await db.collection("profiles").find({}).toArray();
      return NextResponse.json({ success: true, profiles });
    }

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const userProfile = await db.collection("profiles").findOne({ userId });

    if (!userProfile) {
      return NextResponse.json({ found: false });
    }

    return NextResponse.json({ found: true, profile: userProfile });
  } catch (err) {
    console.error("Failed to fetch profile from MongoDB:", err);
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, inGameName, uid, game, verificationStatus, verificationScreenshot, status } = body;

    if (!userId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    // Fetch existing profile to preserve fields if we are only updating verification details
    const existingProfile = await db.collection("profiles").findOne({ userId });

    const profileData = {
      userId,
      inGameName: inGameName !== undefined ? inGameName : (existingProfile?.inGameName || ""),
      uid: uid !== undefined ? uid : (existingProfile?.uid || ""),
      game: game !== undefined ? game : (existingProfile?.game || "Free Fire"),
      verificationStatus: verificationStatus !== undefined ? verificationStatus : (existingProfile?.verificationStatus || "unverified"),
      verificationScreenshot: verificationScreenshot !== undefined ? verificationScreenshot : (existingProfile?.verificationScreenshot || null),
      status: status !== undefined ? status : (existingProfile?.status || "active"),
      updatedAt: new Date().toISOString(),
    };

    // Upsert user profile
    await db.collection("profiles").updateOne(
      { userId },
      { $set: profileData },
      { upsert: true }
    );

    return NextResponse.json({ success: true, profile: profileData });
  } catch (err) {
    console.error("Failed to save profile to MongoDB:", err);
    return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const result = await db.collection("profiles").deleteOne({ userId });

    return NextResponse.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) {
    console.error("Failed to delete profile from MongoDB:", err);
    return NextResponse.json({ error: "Failed to delete profile" }, { status: 500 });
  }
}

