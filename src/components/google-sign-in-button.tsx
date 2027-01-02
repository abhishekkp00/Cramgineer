"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type AuthUser = { email?: string };

export default function GoogleSignInButton() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(async ({ data, error: authError }) => {
      if (authError) setError(authError.message);
      setUser(data.user ? { email: data.user.email } : null);
      if (data.user) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
        setIsAdmin(profile?.role === "admin");
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? { email: session.user.email } : null);
      if (!session?.user) setIsAdmin(false);
      else supabase.from("profiles").select("role").eq("id", session.user.id).maybeSingle().then(({ data: profile }) => setIsAdmin(profile?.role === "admin"));
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signIn() {
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) {
        setError(authError.message);
        setLoading(false);
      }
    } catch {
      setError("Authentication could not start. Check the Supabase and Google OAuth configuration.");
      setLoading(false);
    }
  }

  async function signOut() {
    setLoading(true);
    const supabase = createClient();
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
    setUser(null);
    setLoading(false);
    window.location.reload();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {loading ? (
        <span className="rounded-full bg-[#20221f] px-5 py-2.5 text-sm font-semibold text-white opacity-60">Checking session…</span>
      ) : user ? (
        <div className="flex flex-col items-end gap-1">
          <span className="max-w-[220px] truncate text-xs text-[#687063]">Signed in as {user.email}</span>
          <div className="flex items-center gap-3"><Link href="/account" className="text-xs font-semibold text-[#71823a] hover:underline">My library</Link>{isAdmin && <Link href="/admin" className="text-xs font-semibold text-[#71823a] hover:underline">Admin dashboard</Link>}</div>
          <button onClick={signOut} className="rounded-full border border-[#dfe2d5] px-5 py-2 text-sm font-semibold text-[#20221f] hover:bg-white">Sign out</button>
        </div>
      ) : (
        <button onClick={signIn} className="rounded-full bg-[#20221f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3c4135]">
          Continue with Google
        </button>
      )}
      {error && <p role="alert" className="max-w-xs text-right text-xs text-red-600">{error}</p>}
    </div>
  );
}
