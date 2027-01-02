import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyPaidPurchase } from "@/lib/purchase-notification";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  const signature = request.headers.get("x-razorpay-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 400 });
  }

  const rawBody = await request.text();
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const received = Buffer.from(signature, "hex");
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody);
    if (event.event !== "payment.captured") {
      return NextResponse.json({ received: true });
    }

    const payment = event.payload?.payment?.entity;
    if (!payment?.order_id || !payment?.id || payment.status !== "captured") {
      return NextResponse.json({ error: "Invalid payment event." }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: purchase } = await admin
      .from("purchases")
      .select("id,amount_paise,currency,status")
      .eq("provider", "razorpay")
      .eq("provider_order_id", payment.order_id)
      .maybeSingle();

    if (!purchase) return NextResponse.json({ received: true });
    if (payment.amount !== purchase.amount_paise || payment.currency !== purchase.currency) {
      console.error("Razorpay webhook amount mismatch for order:", payment.order_id);
      return NextResponse.json({ error: "Payment amount mismatch." }, { status: 400 });
    }

    if (purchase.status !== "paid") {
      const { error } = await admin
        .from("purchases")
        .update({
          status: "paid",
          provider_payment_id: payment.id,
          paid_at: new Date().toISOString(),
        })
        .eq("id", purchase.id)
        .eq("status", "pending");
      if (error) {
        console.error("Razorpay webhook purchase update failed:", error.message);
        return NextResponse.json({ error: "Could not update purchase." }, { status: 500 });
      }
    }

    await notifyPaidPurchase(purchase.id, new URL(request.url).origin);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook processing failed:", error);
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }
}
