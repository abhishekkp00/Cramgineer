import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyPaidPurchase } from "@/lib/purchase-notification";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in before verifying payment." }, { status: 401 });

    const body = await request.json();
    const orderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id : "";
    const paymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id : "";
    const signature = typeof body.razorpay_signature === "string" ? body.razorpay_signature : "";
    if (!orderId || !paymentId || !signature) {
      return NextResponse.json({ error: "Payment verification details are incomplete." }, { status: 400 });
    }

    const keyId = process.env.PAYMENT_KEY_ID;
    const keySecret = process.env.PAYMENT_KEY_SECRET;
    if (process.env.PAYMENT_PROVIDER !== "razorpay" || !keyId || !keySecret) {
      return NextResponse.json({ error: "Payment service is not configured." }, { status: 503 });
    }

    const admin = createAdminClient();
    const { data: purchase, error: purchaseError } = await admin
      .from("purchases")
      .select("id,student_id,note_id,amount_paise,status,provider_order_id")
      .eq("student_id", user.id)
      .eq("provider_order_id", orderId)
      .eq("provider", "razorpay")
      .maybeSingle();

    if (purchaseError || !purchase) {
      return NextResponse.json({ error: "No matching purchase was found." }, { status: 404 });
    }
    if (purchase.status === "paid") return NextResponse.json({ success: true, alreadyVerified: true });

    const expected = createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest();
    let received: Buffer;
    try {
      received = Buffer.from(signature, "hex");
    } catch {
      return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    }
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
      return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Basic ${auth}` },
      cache: "no-store",
    });
    const payment = await paymentResponse.json();

    if (!paymentResponse.ok ||
        payment.order_id !== orderId ||
        payment.amount !== purchase.amount_paise ||
        payment.currency !== "INR" ||
        payment.status !== "captured") {
      return NextResponse.json({ error: "Payment has not been captured or its details do not match. If money was deducted, contact support." }, { status: 409 });
    }

    const { error: updateError } = await admin
      .from("purchases")
      .update({
        status: "paid",
        provider_payment_id: paymentId,
        paid_at: new Date().toISOString(),
      })
      .eq("id", purchase.id)
      .eq("student_id", user.id)
      .eq("status", "pending");

    if (updateError) {
      console.error("Could not mark purchase paid:", updateError.message);
      return NextResponse.json({ error: "Payment was verified but access update failed. Contact support with your payment ID." }, { status: 500 });
    }

    await notifyPaidPurchase(purchase.id, new URL(request.url).origin);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Payment verification route failed:", error);
    return NextResponse.json({ error: "Unexpected payment verification error." }, { status: 500 });
  }
}
