import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, LibraryBig, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function MaterialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="min-h-screen bg-[#fbf8f0] px-5 py-16 text-[#14264a]">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#e8e0ce] bg-[#fffdf8] p-8 text-center shadow-sm">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f5e9bd] text-[#876700]"><ShieldCheck size={25}/></div>
          <h1 className="mt-5 text-2xl font-black">Sign in to access your material</h1>
          <p className="mt-3 text-sm leading-6 text-[#66718a]">Use the same Google account that purchased this note, then return to this page.</p>
          <Link href="/" className="mt-6 inline-flex rounded-xl bg-[#14264a] px-5 py-3 text-sm font-bold text-white">Go to Cramgineer</Link>
        </div>
      </main>
    );
  }

  const { data: purchase } = await supabase.from("purchases")
    .select("id,status,paid_at")
    .eq("student_id", user.id)
    .eq("note_id", id)
    .eq("status", "paid")
    .maybeSingle();
  if (!purchase) notFound();

  const { data: note } = await supabase.from("notes")
    .select("id,title,description,note_type,module_number,content_type,subject:subjects(title,subject_code,semester:semesters(name,scheme))")
    .eq("id", id)
    .maybeSingle();
  if (!note) notFound();

  const subjectValue = Array.isArray(note.subject) ? note.subject[0] : note.subject;
  const semesterValue = (subjectValue && Array.isArray(subjectValue.semester) ? subjectValue.semester[0] : subjectValue?.semester) as { name: string; scheme: string } | null | undefined;
  const categoryLabel = note.content_type === "cheat_sheet" ? "Cheat sheet" : note.content_type === "important_questions" ? "Important questions" : "Short notes";

  return (
    <main className="min-h-screen bg-[#fbf8f0] text-[#14264a]">
      <header className="border-b border-[#e8e0ce] bg-[#fffdf8]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5 font-black"><Image src="/cramgineer-mark.svg" alt="Cramgineer" width={38} height={38} priority/>cramgineer<span className="text-[#d8a900]">.</span></Link>
          <Link href="/account" className="inline-flex items-center gap-2 text-sm font-bold text-[#66718a] hover:text-[#14264a]"><LibraryBig size={16}/> My library</Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-10 md:py-14">
        <Link href="/account" className="inline-flex items-center gap-2 text-xs font-bold text-[#7a8497] hover:text-[#14264a]"><ArrowLeft size={15}/> Back to your library</Link>
        <section className="mt-6 overflow-hidden rounded-[28px] border border-[#e8e0ce] bg-[#fffdf8] shadow-[0_24px_65px_-48px_rgba(20,38,74,.4)]">
          <div className="border-b border-[#e8e0ce] bg-[linear-gradient(120deg,#fff9e8,#fffdf8_58%,#f2f5f8)] px-6 py-8 md:px-9 md:py-10">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[.16em] text-[#9a7800]"><span className="rounded-full bg-[#f5e9bd] px-3 py-1.5">Purchased material</span><span className="inline-flex items-center gap-1 rounded-full bg-[#edf3e7] px-3 py-1.5 text-[#637b3a]"><ShieldCheck size={12}/> Access verified</span></div>
            <h1 className="mt-5 max-w-2xl text-3xl font-black leading-tight tracking-[-.04em] md:text-4xl">{note.title}</h1>
            <p className="mt-3 text-sm text-[#66718a]">{subjectValue ? `${subjectValue.subject_code} · ${subjectValue.title}` : "Cramgineer study material"}{semesterValue ? ` · ${semesterValue.scheme} Scheme` : ""}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-[#63718a]"><span className="rounded-lg border border-[#e8e0ce] bg-white/80 px-3 py-2">{note.note_type === "module" ? `Module ${note.module_number}` : "Complete subject"}</span><span className="rounded-lg border border-[#e8e0ce] bg-white/80 px-3 py-2">{categoryLabel}</span></div>
          </div>
          <div className="px-6 py-7 md:px-9">
            <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f5e9bd] text-[#876700]"><FileText size={19}/></span><div><h2 className="text-base font-black">Your study material is ready</h2><p className="mt-1 max-w-xl text-sm leading-6 text-[#66718a]">{note.description || "Open the PDF to study online, or download a copy for offline revision."}</p></div></div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <a href={`/api/notes/${id}/file`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14264a] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#203b6d]"><FileText size={17}/> Open PDF</a>
              <a href={`/api/notes/${id}/file?download=1`} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dcd4c2] bg-white px-5 py-3.5 text-sm font-bold text-[#14264a] transition hover:border-[#d8a900] hover:bg-[#fffaf0]"><Download size={17}/> Download PDF</a>
            </div>
            <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-[#7a8497]"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#718b45]"/> Every request is checked against your signed-in account and completed purchase. The original Google Drive file is not exposed publicly.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
