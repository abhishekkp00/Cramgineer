import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function MaterialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return (
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="text-2xl font-semibold">Sign in to access your material</h1>
        <p className="mt-3 text-sm text-gray-600">Use the same Google account that you used to purchase this note, then open this link again.</p>
        <Link href="/" className="mt-6 inline-block rounded-xl bg-[#20221f] px-5 py-3 text-sm font-semibold text-white">Go to Cramgineer sign in</Link>
      </main>
    );
  }

  const { data: purchase } = await supabase.from("purchases")
    .select("id,status")
    .eq("student_id", user.id)
    .eq("note_id", id)
    .eq("status", "paid")
    .maybeSingle();
  if (!purchase) notFound();

  const { data: note } = await supabase.from("notes").select("title").eq("id", id).maybeSingle();
  if (!note) notFound();

  return (
    <main className="mx-auto max-w-xl px-5 py-20 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-[#879b42]">Cramgineer · Purchased material</p>
      <h1 className="mt-3 text-3xl font-semibold">{note.title}</h1>
      <p className="mt-3 text-sm text-gray-600">Your account is verified as the purchaser. You can open the private PDF below.</p>
      <a href={`/api/notes/${id}/file`} className="mt-7 inline-block rounded-xl bg-[#20221f] px-6 py-3 text-sm font-semibold text-white">Open PDF</a>
      <p className="mt-5 text-xs text-gray-500">Access is checked against your signed-in Google account and purchase record.</p>
    </main>
  );
}
