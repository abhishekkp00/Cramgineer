export async function sendPurchaseEmail(input: {
  to: string;
  noteTitle: string;
  materialUrl: string;
  amountPaise: number;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MATERIAL_EMAIL_FROM;
  if (!apiKey || !from) {
    console.warn("Material email not sent: RESEND_API_KEY or MATERIAL_EMAIL_FROM is missing.");
    return false;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: `Your Cramgineer material is ready: ${input.noteTitle}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#20221f">
          <h2>Your purchase is confirmed.</h2>
          <p>Payment received: ₹${(input.amountPaise / 100).toFixed(2)}.</p>
          <p><strong>${input.noteTitle}</strong> is now available in your Cramgineer account.</p>
          <p><a href="${input.materialUrl}" style="display:inline-block;background:#20221f;color:white;padding:12px 18px;border-radius:8px;text-decoration:none">Open my material</a></p>
          <p>This link only works when you sign in with the Google account used for the purchase. Do not share your account credentials.</p>
        </div>
      `,
    }),
  });
  if (!response.ok) {
    console.error("Resend email failed:", await response.text());
    return false;
  }
  return true;
}
