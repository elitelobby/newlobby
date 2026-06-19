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

    const withdrawals = await db.collection("withdrawals")
      .find(query)
      .sort({ submittedAt: -1 })
      .toArray();

    return NextResponse.json(withdrawals);
  } catch (err) {
    console.error("Failed to fetch withdrawals:", err);
    return NextResponse.json({ error: "Failed to fetch withdrawals" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { refId, userId, username, amount, netAmount, fee, method, upiId, upiName, bankAccount, bankIfsc, bankName, bankMobile } = body;

    if (!userId || !amount || !refId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const withdrawal = {
      refId,
      userId,
      username: username || "Unknown",
      amount: Number(amount),
      netAmount: Number(netAmount),
      fee: Number(fee),
      method,
      upiId: upiId || null,
      upiName: upiName || null,
      bankAccount: bankAccount || null,
      bankIfsc: bankIfsc || null,
      bankName: bankName || null,
      bankMobile: bankMobile || null,
      status: "pending",
      submittedAt: new Date().toISOString(),
    };

    await db.collection("withdrawals").insertOne(withdrawal);

    return NextResponse.json({ success: true, withdrawal });
  } catch (err) {
    console.error("Failed to submit withdrawal request:", err);
    return NextResponse.json({ error: "Failed to submit withdrawal" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { refId, status } = body;

    if (!refId || !status || !["approved", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("elitelobby");

    const w = await db.collection("withdrawals").findOne({ refId });
    if (!w) {
      return NextResponse.json({ error: "Withdrawal request not found" }, { status: 404 });
    }

    if (w.status !== "pending") {
      return NextResponse.json({ error: "Withdrawal is already processed" }, { status: 400 });
    }

    await db.collection("withdrawals").updateOne(
      { refId },
      { $set: { status, processedAt: new Date().toISOString() } }
    );

    if (status === "approved") {
      const notif = {
        id: `notif-${Date.now()}`,
        userId: w.userId,
        title: "Withdrawal Processed! 💸",
        message: `Your withdrawal of ₹${w.netAmount} has been processed and sent to your account.`,
        type: "withdrawal_processed",
        read: false,
        dismissed: false,
        created_at: new Date().toISOString(),
      };
      await db.collection("notifications").insertOne(notif);
    } else {
      // Refund the balance back to the user atomically
      await db.collection("profiles").findOneAndUpdate(
        { userId: w.userId },
        {
          $inc: { walletBalance: Number(w.amount) },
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

      const tx = {
        id: `tx-${Date.now()}`,
        userId: w.userId,
        type: "winning",
        amount: Number(w.amount),
        status: "completed",
        note: `Refund: Rejected Withdrawal (${w.refId})`,
        created_at: new Date().toISOString(),
      };
      await db.collection("transactions").insertOne(tx);

      const notif = {
        id: `notif-${Date.now()}`,
        userId: w.userId,
        title: "Withdrawal Rejected ❌",
        message: `Your withdrawal of ₹${w.amount} was rejected. Funds have been refunded to your wallet.`,
        type: "deposit_rejected",
        read: false,
        dismissed: false,
        created_at: new Date().toISOString(),
      };
      await db.collection("notifications").insertOne(notif);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to process withdrawal request:", err);
    return NextResponse.json({ error: "Failed to process withdrawal" }, { status: 500 });
  }
}
