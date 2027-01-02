import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, BookOpen, FileText, LibraryBig, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="min-h-screen bg-[#fbf8f0] px-5 py-16 text-[#14264a]">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#e8e0ce] bg-[#fffdf8] p-8 text-center shadow-sm">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f5e9bd] text-[#876700]"><LibraryBig size={25}/></div>
          <h1 className="mt-5 text-2xl font-black">Your study library</h1>
          <p className="mt-3 text-sm leading-6 text-[#66718a]">Sign in with the Google account you use on Cramgineer to view your purchased material.</p>
          <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#14264a] px-5 py-3 text-sm font-bold text-white">Go to sign in</Link>
        </div>
      </main>
    );
  }

  const { data: purchases, error: purchaseError } = await supabase
    .from("purchases")
    .select("id,note_id")
    .eq("student_id", user.id)
    .eq("status", "paid");

  const noteIds = [...new Set((purchases ?? []).map((purchase) => purchase.note_id))];
  const { data: notes, error: notesError } = noteIds.length
    ? await supabase.from("notes").select("id,title,description,content_type,note_type,module_number,price_paise,subject_id").in("id", noteIds)
    : { data: [], error: null };

  const subjectIds = [...new Set((notes ?? []).map((note) => note.subject_id))];
  const { data: subjects } = subjectIds.length
    ? await supabase.from("subjects").select("id,title,subject_code").in("id", subjectIds)
    : { data: [] };

  const subjectById = new Map((subjects ?? []).map((subject) => [subject.id, subject]));
  const noteById = new Map((notes ?? []).map((note) => [note.id, note]));
  const ownedNotes = noteIds.map((id) => noteById.get(id)).filter((note): note is NonNullable<typeof note> => Boolean(note));

  return (
    <main className="min-h-screen bg-[#fbf8f0] text-[#14264a]">
      <header className="border-b border-[#e8e0ce] bg-[#fffdf8]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5 font-black"><Image src="/cramgineer-mark.svg" alt="Cramgineer" width={38} height={38} priority/>cramgineer<span className="text-[#d8a900]">.</span></Link>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#66718a] hover:text-[#14264a]"><ArrowLeft size={16}/> Browse notes</Link>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-5 py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-black uppercase tracking-[.18em] text-[#a17b00]">Your account</p><h1 className="mt-2 text-3xl font-black tracking-[-.04em] md:text-4xl">My study library</h1><p className="mt-2 text-sm text-[#66718a]">Your purchased notes, together in one place.</p></div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#dce5d1] bg-white px-3 py-2 text-xs font-semibold text-[#637b3a]"><ShieldCheck size={15}/> Signed in and verified</div>
        </div>

        {purchaseError || notesError ? (
          <div role="alert" className="mt-8 rounded-2xl border border-[#ead8c9] bg-white p-6 text-sm text-[#8a4b2b]">Your library could not be loaded right now. Refresh this page in a moment.</div>
        ) : ownedNotes.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[#e8e0ce] bg-[#fffdf8] px-6 py-12 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f5e9bd] text-[#876700]"><BookOpen size={25}/></div>
            <h2 className="mt-5 text-xl font-black">Your library is waiting</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#66718a]">When you purchase a note, it will appear here. You can return to it whenever you need to revise.</p>
            <Link href="/#catalog" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#14264a] px-5 py-3 text-sm font-bold text-white">Explore study notes</Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {ownedNotes.map((note) => {
              const subject = subjectById.get(note.subject_id);
              return (
                <article key={note.id} className="flex flex-col rounded-2xl border border-[#e8e0ce] bg-[#fffdf8] p-5 shadow-[0_12px_30px_-26px_rgba(20,38,74,.35)]">
                  <div className="flex items-start justify-between gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f5e9bd] text-[#876700]"><FileText size={19}/></span><span className="rounded-full bg-[#edf3e7] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#637b3a]">Purchased</span></div>
                  <h2 className="mt-4 text-lg font-black leading-snug">{note.title}</h2>
                  <p className="mt-1 text-xs font-semibold text-[#8a7840]">{subject ? subject.subject_code + " · " + subject.title : "Study material"}</p>
                  <p className="mt-3 text-xs text-[#66718a]">{note.note_type === "module" ? "Module " + note.module_number : "Complete subject"} · {note.content_type === "short_notes" ? "Short notes" : note.content_type === "cheat_sheet" ? "Cheat sheet" : "Important questions"}</p>
                  {note.description && <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#66718a]">{note.description}</p>}
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#eee7d9] pt-4 mt-5"><span className="text-xs font-semibold text-[#7b8495]">₹{(note.price_paise / 100).toFixed(0)} paid</span><Link href={`/materials/${note.id}`} className="rounded-xl bg-[#14264a] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#203b6d]">Open material</Link></div>
                </article>
              );
            })}
          </div>
        )}
        <p className="mt-8 flex items-start gap-2 text-xs leading-5 text-[#7a8497]"><ShieldCheck size={15} className="mt-0.5 shrink-0"/> Only purchases linked to this signed-in account appear here. PDF access is checked again before the file is served.</p>
      </div>
    </main>
  );
}
