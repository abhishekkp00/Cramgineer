import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in before purchasing." }, { status: 401 });

    const body = await request.json();
    const noteId = typeof body.noteId === "string" ? body.noteId : "";
    if (!noteId) return NextResponse.json({ error: "A valid note is required." }, { status: 400 });

    const { data: note, error: noteError } = await supabase
      .from("notes")
      .select("id,title,price_paise,is_published,content_type,subjects!inner(is_published,semesters!inner(is_published))")
      .eq("id", noteId)
      .eq("is_published", true)
      .eq("subjects.is_published", true)
      .eq("subjects.semesters.is_published", true)
      .maybeSingle();

    if (noteError || !note) return NextResponse.json({ error: "This note is unavailable." }, { status: 404 });
    if (!Number.isInteger(note.price_paise) || note.price_paise < 100) {
      return NextResponse.json({ error: "This note has an invalid payment amount." }, { status: 400 });
    }

    const keyId = process.env.PAYMENT_KEY_ID;
    const keySecret = process.env.PAYMENT_KEY_SECRET;
    if (process.env.PAYMENT_PROVIDER !== "razorpay" || !keyId || !keySecret) {
      return NextResponse.json({ error: "Payment service is not configured." }, { status: 503 });
    }

    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("purchases")
      .select("id,status")
      .eq("student_id", user.id)
      .eq("note_id", note.id)
      .maybeSingle();

    if (existing?.status === "paid") {
      return NextResponse.json({ error: "You already own this note." }, { status: 409 });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const razorpayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: note.price_paise,
        currency: "INR",
        receipt: `cram_${user.id.slice(0, 8)}_${note.id.slice(0, 8)}_${Date.now()}`,
        notes: { student_id: user.id, note_id: note.id },
      }),
      cache: "no-store",
    });

    const order = await razorpayResponse.json();
    if (!razorpayResponse.ok || typeof order.id !== "string") {
      console.error("Razorpay order creation failed:", order);
      return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 502 });
    }

    const purchasePayload = {
      student_id: user.id,
      note_id: note.id,
      amount_paise: note.price_paise,
      currency: "INR",
      status: "pending",
      provider: "razorpay",
      provider_order_id: order.id,
      provider_payment_id: null,
      paid_at: null,
    };

    const { error: purchaseError } = await admin
      .from("purchases")
      .upsert(purchasePayload, { onConflict: "student_id,note_id" });

    if (purchaseError) {
      console.error("Purchase record creation failed:", purchaseError.message);
      return NextResponse.json({ error: "Could not create purchase record." }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      amount: note.price_paise,
      currency: "INR",
      keyId,
      noteTitle: note.title,
      email: user.email ?? "",
    });
  } catch (error) {
    console.error("Payment order route failed:", error);
    return NextResponse.json({ error: "Unexpected payment error." }, { status: 500 });
  }
}
