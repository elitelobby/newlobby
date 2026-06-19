import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";

function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export async function POST(req: NextRequest) {
  try {
    const { amount } = await req.json() as { amount: number };

    if (!amount || typeof amount !== "number" || amount < 100) {
      return NextResponse.json({ error: "Minimum deposit is ₹100" }, { status: 400 });
    }
    if (amount > 50000) {
      return NextResponse.json({ error: "Maximum deposit is ₹50,000 per transaction" }, { status: 400 });
    }

    const razorpay = getRazorpay();
    if (!razorpay) {
      return NextResponse.json({ manual: true, message: "Razorpay not configured — use manual UPI" });
    }

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `el_${Date.now()}`,
      notes: { platform: "EliteLobby", type: "wallet_topup" },
    });

    return NextResponse.json({
      orderId: order.id,
      amount,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Razorpay order creation failed:", err);
    return NextResponse.json({ error: "Payment gateway error. Please try again." }, { status: 502 });
  }
}
