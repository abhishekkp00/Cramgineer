import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, FileText, Layers3, ListChecks, NotebookPen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import PurchaseButton from "@/components/purchase-button";
import NotePreviewButton from "@/components/note-preview-button";

const categories = [
  { id: "short_notes", title: "Short Notes", subtitle: "Concise, module-wise study notes.", icon: NotebookPen },
  { id: "cheat_sheet", title: "Cheat Sheets", subtitle: "Quick-reference material for revision.", icon: Layers3 },
  { id: "important_questions", title: "Important Questions", subtitle: "8–10 exam-focused questions selected for revision.", icon: ListChecks },
] as const;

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
  // These reads do not depend on each other, so run them together.
  const [{ data: { user } }, { data: notes }] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("notes")
      .select("id,title,description,content_type,note_type,module_number,price_paise")
      .eq("subject_id", subject.id)
      .eq("is_published", true)
      .order("module_number"),
  ]);

  const { data: purchases } = user
    ? await supabase.from("purchases").select("note_id").eq("student_id", user.id).eq("status", "paid")
    : { data: [] as { note_id: string }[] };
  const ownedNoteIds = new Set((purchases ?? []).map((purchase) => purchase.note_id));

  return (
    <main className="min-h-screen bg-[#fbf8f0] text-[#14264a]">
      <header className="border-b border-[#e8e0ce] bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4"><Link href="/" className="flex items-center gap-2 font-bold text-lg"><Image src="/cramgineer-mark.svg" alt="Cramgineer logo" width={38} height={38} priority className="h-[38px] w-[38px]"/>Cramgineer</Link><Link href={`/scheme/${semester.scheme}`} className="flex items-center gap-2 text-sm text-[#73776c] hover:text-[#14264a]"><ArrowLeft size={16}/> Back to scheme</Link></div></header>
      <div className="mx-auto max-w-5xl px-5 py-12">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#a17b00]">{semester.scheme} Scheme · {semester.name}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{subject.title}</h1>
        <p className="mt-2 text-sm text-[#66718a]">{subject.subject_code}</p>
        {subject.description && <p className="mt-5 max-w-2xl text-sm leading-6 text-[#66718a]">{subject.description}</p>}
        <div className="mt-10 grid gap-5">
          {categories.map(({id: categoryId,title,subtitle,icon: Icon}) => {
            const categoryNotes = (notes ?? []).filter(note => (note.content_type ?? "short_notes") === categoryId);
            return <section key={categoryId} className="rounded-2xl border border-[#e8e0ce] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f5e9bd] text-[#876700]"><Icon size={20}/></span><div><h2 className="text-xl font-semibold">{title}</h2><p className="mt-1 text-sm text-[#66718a]">{subtitle}</p></div></div>
                <span className="rounded-full bg-[#f5e9bd] px-3 py-1 text-xs font-semibold text-[#876700]">{categoryNotes.length} {categoryNotes.length === 1 ? "resource" : "resources"}</span>
              </div>
              {categoryNotes.length === 0 ? <p className="mt-5 rounded-xl bg-[#fffdf8] px-4 py-4 text-sm text-[#7a8497]">Resources will be added here soon.</p> : <div className="mt-5 divide-y divide-[#eeeeea] border-t border-[#eee7d9]">
                {categoryNotes.map(note=><article key={note.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3"><FileText size={18} className="mt-0.5 shrink-0 text-[#a17b00]"/><div><h3 className="font-semibold">{note.title}</h3><p className="mt-1 text-xs text-[#7a8497]">{note.note_type === "module" ? `Module ${note.module_number}` : "Complete subject"}</p>{note.description && <p className="mt-2 text-sm text-[#66718a]">{note.description}</p>}</div></div>
                  <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end"><span className="text-lg font-semibold">₹{(note.price_paise / 100).toFixed(0)}</span>{ownedNoteIds.has(note.id) ? <Link href={`/materials/${note.id}`} className="rounded-xl bg-[#f5e9bd] px-4 py-2.5 text-xs font-semibold text-[#657a31]">Open material</Link> : <><NotePreviewButton noteId={note.id} /><PurchaseButton noteId={note.id} pricePaise={note.price_paise} /></>}</div>
                </article>)}
              </div>}
              {categoryId === "important_questions" && <p className="mt-4 text-xs text-[#7a8497]">Price starts at ₹9. Each published set should contain 8–10 exam-specific questions.</p>}
            </section>;
          })}
        </div>
        <p className="mt-8 text-xs leading-5 text-[#7a8497]">Purchased PDFs are delivered through private, account-verified links. Sign in with the Google account used for purchase to open your material.</p>
      </div>
    </main>
  );
}
