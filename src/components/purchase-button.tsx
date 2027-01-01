"use client";

import { useState } from "react";

type CheckoutResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = { open: () => void };
type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { email?: string };
  method?: { upi?: boolean; card?: boolean; netbanking?: boolean; wallet?: boolean };
  handler: (response: CheckoutResponse) => void;
  modal?: { ondismiss?: () => void };
  theme?: { color?: string };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export default function PurchaseButton({ noteId, pricePaise }: { noteId: string; pricePaise: number }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function startPayment() {
    setBusy(true);
    setMessage("");
    try {
      const orderResponse = await fetch("/api/payments/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId }),
      });
      const order = await orderResponse.json();
      if (!orderResponse.ok) throw new Error(order.error ?? "Could not start payment.");

      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
          if (existing) {
            existing.addEventListener("load", () => resolve(), { once: true });
            existing.addEventListener("error", () => reject(new Error("Could not load Razorpay Checkout.")), { once: true });
            return;
          }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Could not load Razorpay Checkout."));
          document.body.appendChild(script);
        });
      }
      if (!window.Razorpay) throw new Error("Razorpay Checkout is unavailable. Refresh and try again.");

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Cramgineer",
        description: order.noteTitle,
        order_id: order.orderId,
        prefill: { email: order.email },
        method: { upi: true, card: false, netbanking: false, wallet: false },
        theme: { color: "#20221f" },
        handler: async (response) => {
          const verifyResponse = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verification = await verifyResponse.json();
          if (!verifyResponse.ok) {
            setMessage(verification.error ?? "Payment verification is pending. Please contact support if money was deducted.");
            setBusy(false);
            return;
          }
          window.location.reload();
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.open();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={startPayment}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-xl bg-[#20221f] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3a3d36] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Processing..." : "Buy now"}
      </button>
      {message && <p role="alert" className="max-w-xs text-right text-xs text-red-600">{message}</p>}
    </div>
  );
}
