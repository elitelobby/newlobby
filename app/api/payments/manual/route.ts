import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const count = await db.collection("payment_requests").countDocuments();
    if (count === 0 && !userId) {
      const mockDocs = [
        {
          id: "p-mock1",
          userId: "user_mock1",
          username: "CyberWarrior99",
          amount: 500,
          bonus: 25,
          utr: "012345678901",
          upi: "cyberwarrior@paytm",
          screenshot: "https://placehold.co/400x600/0a0a14/7c3aed?text=Payment+Screenshot",
          status: "pending",
          createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
        },
        {
          id: "p-mock2",
          userId: "user_mock2",
          username: "NeonSniper88",
          amount: 1000,
          bonus: 100,
          utr: "098765432100",
          upi: "neonsniper@okaxis",
          screenshot: "https://placehold.co/400x600/0a0a14/06b6d4?text=Payment+Screenshot",
          status: "pending",
          createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        },
        {
          id: "p-mock3",
          userId: "user_mock3",
          username: "GhostRider_X",
          amount: 200,
          bonus: 0,
          utr: "055566677700",
          upi: "ghostrider@upi",
          screenshot: null,
          status: "pending",
          createdAt: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
        },
        {
          id: "p-mock4",
          userId: "user_mock4",
          username: "TGFF Warner",
          amount: 2000,
          bonus: 300,
          utr: "020304050607",
          upi: "stormraider@ybl",
          screenshot: "https://placehold.co/400x600/0a0a14/f59e0b?text=Payment+Screenshot",
          status: "pending",
          createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        },
      ];
      await db.collection("payment_requests").insertMany(mockDocs);
    }

    let query = {};
    if (userId) {
      query = { userId };
    }

    const requests = await db.collection("payment_requests")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(requests);
  } catch (err) {
    console.error("Failed to fetch payment requests:", err);
    return NextResponse.json({ error: "Failed to fetch payments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, username, amount, bonus, utr, upi, screenshot } = body;

    if (!userId || !amount || !utr) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const request = {
      id: `p-${Date.now()}`,
      userId,
      username: username || "Unknown",
      amount: Number(amount),
      bonus: Number(bonus || 0),
      utr,
      upi: upi || "",
      screenshot: screenshot || null,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    await db.collection("payment_requests").insertOne(request);

    return NextResponse.json({ success: true, request });
  } catch (err) {
    console.error("Failed to submit payment request:", err);
    return NextResponse.json({ error: "Failed to submit request" }, { status: 500 });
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

    const request = await db.collection("payment_requests").findOne({ id });
    if (!request) {
      return NextResponse.json({ error: "Payment request not found" }, { status: 404 });
    }

    if (request.status !== "pending") {
      return NextResponse.json({ error: "Request is already processed" }, { status: 400 });
    }

    await db.collection("payment_requests").updateOne(
      { id },
      { $set: { status, processedAt: new Date().toISOString() } }
    );

    if (status === "approved") {
      const totalAmount = Number(request.amount) + Number(request.bonus || 0);

      const tx = {
        id: `tx-${Date.now()}`,
        userId: request.userId,
        type: "deposit",
        amount: totalAmount,
        status: "completed",
        note: `Approved Manual Deposit (UTR: ${request.utr})`,
        created_at: new Date().toISOString(),
      };
      await db.collection("transactions").insertOne(tx);

      await db.collection("profiles").findOneAndUpdate(
        { userId: request.userId },
        {
          $inc: { walletBalance: totalAmount },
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
        { upsert: true }
      );

      const notif = {
        id: `notif-${Date.now()}`,
        userId: request.userId,
        title: "Deposit Approved! 🎉",
        message: `Your deposit of ₹${request.amount} (plus ₹${request.bonus || 0} bonus) has been approved and credited.`,
        type: "deposit_approved",
        read: false,
        dismissed: false,
        created_at: new Date().toISOString(),
      };
      await db.collection("notifications").insertOne(notif);
    } else {
      const notif = {
        id: `notif-${Date.now()}`,
        userId: request.userId,
        title: "Deposit Rejected ❌",
        message: `Your deposit of ₹${request.amount} (UTR: ${request.utr}) was rejected. Please contact support.`,
        type: "deposit_rejected",
        read: false,
        dismissed: false,
        created_at: new Date().toISOString(),
      };
      await db.collection("notifications").insertOne(notif);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to process payment request:", err);
    return NextResponse.json({ error: "Failed to process payment" }, { status: 500 });
  }
}
