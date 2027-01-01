import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, FileText, LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function SubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: subject } = await supabase
    .from("subjects")
    .select("id,title,subject_code,description,semester_id,semesters!inner(name,semester_number,scheme,is_published)")
    .eq("id", id)
    .eq("is_published", true)
    .eq("semesters.is_published", true)
    .maybeSingle();

  if (!subject) notFound();

  const semester = Array.isArray(subject.semesters) ? subject.semesters[0] : subject.semesters;
  const { data: notes } = await supabase
    .from("notes")
    .select("id,title,description,note_type,module_number,price_paise")
    .eq("subject_id", subject.id)
    .eq("is_published", true)
    .order("note_type")
    .order("module_number");

  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#20221f]">
      <header className="border-b border-[#e6e7de] bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4"><Link href="/" className="flex items-center gap-2 font-bold text-lg"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#20221f] text-[#d9f27a]"><BookOpen size={18}/></span>Cramgineer</Link><Link href={`/scheme/${semester.scheme}`} className="flex items-center gap-2 text-sm text-[#73776c] hover:text-black"><ArrowLeft size={16}/> Back to scheme</Link></div></header>
      <div className="mx-auto max-w-5xl px-5 py-12">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#879b42]">{semester.scheme} Scheme · {semester.name}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{subject.title}</h1>
        <p className="mt-2 text-sm text-[#777b70]">{subject.subject_code}</p>
        {subject.description && <p className="mt-5 max-w-2xl text-sm leading-6 text-[#777b70]">{subject.description}</p>}
        <div className="mt-9 flex items-center justify-between"><h2 className="text-xl font-semibold">Available notes</h2><span className="text-xs text-[#85887f]">{notes?.length ?? 0} items</span></div>
        {!notes?.length && <div className="mt-4 rounded-2xl border border-[#e7e8df] bg-white p-8 text-sm text-[#777b70]">Notes for this subject will be published soon.</div>}
        <div className="mt-4 grid gap-3">
          {(notes ?? []).map(note=><article key={note.id} className="flex flex-col gap-4 rounded-2xl border border-[#e7e8df] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eff2e5] text-[#778b3d]"><FileText size={18}/></span><div><h3 className="font-semibold">{note.title}</h3><p className="mt-1 text-xs text-[#85887f]">{note.note_type === "module" ? `Module ${note.module_number}` : "Complete subject notes"}</p>{note.description && <p className="mt-2 text-sm text-[#777b70]">{note.description}</p>}</div></div><div className="flex items-center justify-between gap-4 sm:justify-end"><span className="text-lg font-semibold">₹{(note.price_paise / 100).toFixed(0)}</span><span className="inline-flex items-center gap-2 rounded-xl bg-[#20221f] px-4 py-2.5 text-xs font-semibold text-white"><LockKeyhole size={14}/> Purchase access coming next</span></div></article>)}
        </div>
        <p className="mt-8 text-xs leading-5 text-[#85887f]">PDFs remain private. Purchase verification and secure viewing/download links will be connected before accepting payments.</p>
      </div>
    </main>
  );
}
