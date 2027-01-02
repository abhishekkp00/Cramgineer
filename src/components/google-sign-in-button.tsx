"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, ChevronRight, CircleUserRound, GraduationCap, LibraryBig, LogOut, Pencil, Settings2, ShieldCheck, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Profile = { full_name: string | null; avatar_url: string | null; role: string };
type AuthUser = { id: string; email?: string; user_metadata?: Record<string, unknown> };

function displayName(user: AuthUser, profile: Profile | null) {
  const metadataName = user.user_metadata?.full_name ?? user.user_metadata?.name;
  return profile?.full_name?.trim() || (typeof metadataName === "string" ? metadataName : "") || "Your profile";
}

export default function GoogleSignInButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    async function loadSession() {
      const { data: { user: currentUser }, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError) setError(authError.message);
      if (!currentUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }
      const { data } = await supabase.from("profiles").select("full_name,avatar_url,role").eq("id", currentUser.id).maybeSingle();
      if (!active) return;
      const nextUser = currentUser as AuthUser;
      const nextProfile = data as Profile | null;
      setUser(nextUser);
      setProfile(nextProfile);
      setName(displayName(nextUser, nextProfile));
      setLoading(false);
    }
    void loadSession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { void loadSession(); });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  async function signIn() {
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (authError) {
      setError(authError.message);
      setLoading(false);
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Enter your name before saving.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    const supabase = createClient();
    const { data, error: updateError } = await supabase
      .from("profiles")
      .update({ full_name: cleanName })
      .eq("id", user.id)
      .select("full_name,avatar_url,role")
      .single();
    if (updateError) {
      setError("Profile could not be saved. Check that the latest database migration has been applied.");
    } else {
      setProfile(data as Profile);
      setName(cleanName);
      setNotice("Profile updated.");
      setIsEditing(false);
      router.refresh();
    }
    setSaving(false);
  }

  async function signOut() {
    const supabase = createClient();
    setLoading(true);
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
    setIsOpen(false);
    setUser(null);
    setProfile(null);
    setLoading(false);
    router.refresh();
  }

  const nameLabel = user ? displayName(user, profile) : "";
  const initials = nameLabel.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "C";

  return (
    <>
      {loading ? (
        <span className="rounded-full border border-[#e8e0ce] bg-white px-4 py-2.5 text-xs font-bold text-[#66718a]">Loading account…</span>
      ) : user ? (
        <button type="button" onClick={() => { setIsOpen(true); setError(""); setNotice(""); }} aria-label="Open account menu" className="inline-flex items-center gap-2 rounded-full border border-[#e8e0ce] bg-white py-1.5 pl-1.5 pr-3 text-left shadow-sm transition hover:border-[#d8b63f] hover:shadow-md">
          <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-[#14264a] text-xs font-black text-white">
            {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover"/> : initials}
          </span>
          <span className="hidden max-w-[130px] truncate text-xs font-bold text-[#14264a] sm:block">{nameLabel}</span>
          <ChevronRight size={14} className="text-[#9b7a0b]"/>
        </button>
      ) : (
        <button type="button" onClick={signIn} className="rounded-full bg-[#14264a] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#203b6d]">Continue with Google</button>
      )}
      {error && !isOpen && <p role="alert" className="max-w-xs text-right text-xs text-red-600">{error}</p>}

      {isOpen && user && (
        <div className="fixed inset-0 z-[100]">
          <button type="button" aria-label="Close account menu" onClick={() => setIsOpen(false)} className="absolute inset-0 cursor-default bg-[#101a2d]/45 backdrop-blur-[2px]"/>
          <aside aria-label="Account sidebar" className="absolute right-0 top-0 flex h-full w-[min(390px,92vw)] flex-col border-l border-[#e8e0ce] bg-[#fbf8f0] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e8e0ce] bg-[#fffdf8] px-5 py-4">
              <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#14264a] text-[#f2c51d]"><GraduationCap size={17}/></span><span className="font-black tracking-tight">Your Cramgineer</span></div>
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Close sidebar" className="grid h-9 w-9 place-items-center rounded-full border border-[#e8e0ce] text-[#66718a] hover:bg-[#f5e9bd]"><X size={17}/></button>
            </div>

            <div className="border-b border-[#e8e0ce] bg-[#fffdf8] px-5 py-6">
              <div className="flex items-center gap-3">
                <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#14264a] text-lg font-black text-white">
                  {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover"/> : initials}
                </span>
                <div className="min-w-0 flex-1"><p className="truncate text-base font-black text-[#14264a]">{nameLabel}</p><p className="mt-1 text-xs text-[#7a8497]">{profile?.role === "admin" ? "Cramgineer administrator" : "Cramgineer student"}</p></div>
              </div>
              <button type="button" onClick={() => { setIsEditing(value => !value); setName(nameLabel); setError(""); setNotice(""); }} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#e5d7a8] bg-[#fff9e7] px-3.5 py-2 text-xs font-bold text-[#866500] hover:bg-[#f8edc9]"><Pencil size={13}/>{isEditing ? "Cancel editing" : "Edit profile"}</button>
              {isEditing && (
                <form onSubmit={saveProfile} className="mt-4 rounded-xl border border-[#e8e0ce] bg-[#fbf8f0] p-3.5">
                  <label htmlFor="cramgineer-profile-name" className="text-xs font-bold text-[#52617b]">Display name</label>
                  <input id="cramgineer-profile-name" value={name} onChange={event => setName(event.target.value)} maxLength={80} required className="mt-1.5 w-full rounded-lg border border-[#ddd4c1] bg-white px-3 py-2.5 text-sm text-[#14264a] outline-none focus:border-[#c49b17]"/>
                  <p className="mt-2 text-[11px] leading-4 text-[#7a8497]">This name is shown in your Cramgineer account menu. Your Google sign-in email is not changed.</p>
                  <button disabled={saving} className="mt-3 w-full rounded-lg bg-[#14264a] px-3 py-2.5 text-xs font-bold text-white disabled:opacity-60">{saving ? "Saving…" : "Save profile"}</button>
                </form>
              )}
              {error && <p role="alert" className="mt-3 text-xs leading-5 text-red-600">{error}</p>}
              {notice && <p role="status" className="mt-3 text-xs text-[#637b3a]">{notice}</p>}
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
              <p className="px-3 pb-2 text-[10px] font-black uppercase tracking-[.18em] text-[#9a8542]">Your study space</p>
              <Link href="/account" onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#14264a] transition hover:bg-white"><LibraryBig size={18} className="text-[#a17b00]"/>My study library<ChevronRight size={15} className="ml-auto text-[#9aa3b2]"/></Link>
              <Link href="/#catalog" onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#14264a] transition hover:bg-white"><BookOpen size={18} className="text-[#a17b00]"/>Browse study notes<ChevronRight size={15} className="ml-auto text-[#9aa3b2]"/></Link>
              {profile?.role === "admin" && <><p className="px-3 pb-2 pt-5 text-[10px] font-black uppercase tracking-[.18em] text-[#9a8542]">Management</p><Link href="/admin" onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-[#14264a] transition hover:bg-white"><Settings2 size={18} className="text-[#a17b00]"/>Admin dashboard<ChevronRight size={15} className="ml-auto text-[#9aa3b2]"/></Link></>}
            </nav>

            <div className="border-t border-[#e8e0ce] bg-[#fffdf8] p-4">
              <div className="mb-3 flex items-center gap-2 px-2 text-[11px] text-[#7a8497]"><ShieldCheck size={14}/> Account-secured purchases</div>
              <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl border border-[#ead8ce] px-3 py-3 text-sm font-bold text-[#9a4c37] transition hover:bg-[#fff4ef]"><LogOut size={17}/>Sign out</button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
