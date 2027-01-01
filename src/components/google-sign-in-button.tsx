"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function GoogleSignInButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function signIn() {
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) setError(authError.message);
    } catch {
      setError("Authentication is not configured yet. Check the Supabase environment and Google provider settings.");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button onClick={signIn} disabled={loading} className="rounded-full bg-[#20221f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3c4135] disabled:cursor-wait disabled:opacity-60">
        {loading ? "Redirecting…" : "Continue with Google"}
      </button>
      {error && <p role="alert" className="max-w-xs text-right text-xs text-red-600">{error}</p>}
    </div>
  );
}
