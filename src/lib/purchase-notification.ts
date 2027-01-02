import { createAdminClient } from "@/lib/supabase/admin";
import { sendPurchaseEmail } from "@/lib/material-email";

export async function notifyPaidPurchase(purchaseId: string, baseUrl: string) {
  const admin = createAdminClient();
  const { data: purchase } = await admin
    .from("purchases")
    .select("id,student_id,note_id,amount_paise,delivery_email_status")
    .eq("id", purchaseId)
    .eq("status", "paid")
    .maybeSingle();
  if (!purchase || purchase.delivery_email_status === "sent" || purchase.delivery_email_status === "sending") return;

  const { data: claimed } = await admin
    .from("purchases")
    .update({ delivery_email_status: "sending" })
    .eq("id", purchase.id)
    .in("delivery_email_status", ["pending", "failed"])
    .select("id")
    .maybeSingle();
  if (!claimed) return;

  const [{ data: profile }, { data: note }] = await Promise.all([
    admin.from("profiles").select("email").eq("id", purchase.student_id).maybeSingle(),
    admin.from("notes").select("title").eq("id", purchase.note_id).maybeSingle(),
  ]);

  if (!profile?.email || !note) {
    await admin.from("purchases").update({ delivery_email_status: "failed" }).eq("id", purchase.id);
    return;
  }

  const sent = await sendPurchaseEmail({
    to: profile.email,
    noteTitle: note.title,
    materialUrl: `${baseUrl}/materials/${purchase.note_id}`,
    amountPaise: purchase.amount_paise,
  });

  await admin.from("purchases").update({
    delivery_email_status: sent ? "sent" : "failed",
    delivery_email_sent_at: sent ? new Date().toISOString() : null,
  }).eq("id", purchase.id);
}
