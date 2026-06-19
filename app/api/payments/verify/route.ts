import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { orderId, paymentId, signature } = await req.json() as {
      orderId: string;
      paymentId: string;
      signature: string;
    };

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json({ error: "Missing payment details" }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json({ error: "Payment gateway not configured" }, { status: 503 });
    }

    const body = `${orderId}|${paymentId}`;
    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(body)
      .digest("hex");

    if (expected !== signature) {
      console.warn("Payment signature mismatch:", { orderId, paymentId });
      return NextResponse.json({ error: "Payment verification failed. Contact support." }, { status: 400 });
    }

    const referenceId = `EL-${paymentId.slice(-8).toUpperCase()}`;
    console.info("Payment verified successfully:", { orderId, paymentId, referenceId });
    return NextResponse.json({ success: true, paymentId, referenceId });
  } catch (err) {
    console.error("Razorpay verification failed:", err);
    return NextResponse.json({ error: "Verification failed. Please try again." }, { status: 500 });
  }
}
