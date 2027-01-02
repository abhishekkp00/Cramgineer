import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import SchemeSubjectBrowser from "@/components/scheme-subject-browser";
import { createClient } from "@/lib/supabase/server";

export default async function SchemePage({ params }: { params: Promise<{ scheme: string }> }) {
  const { scheme } = await params;
  if (scheme !== "2022" && scheme !== "2025") notFound();

  const supabase = await createClient();
  const { data: semesters, error } = await supabase
    .from("semesters")
    .select("id,scheme,semester_number,name")
    .eq("scheme", scheme)
    .eq("is_published", true)
    .order("semester_number");

  if (error) {
    return <main className="min-h-screen bg-[#fbf8f0] px-5 py-16 text-center"><p>Could not load this scheme right now. Please try again.</p></main>;
  }

  const semesterIds = (semesters ?? []).map((semester) => semester.id);
  const { data: subjects } = semesterIds.length
    ? await supabase.from("subjects").select("id,semester_id,title,subject_code,description").in("semester_id", semesterIds).eq("is_published", true).order("title")
    : { data: [] as { id: string; semester_id: string; title: string; subject_code: string; description: string | null }[] };

  return (
    <main className="min-h-screen bg-[#fbf8f0] text-[#14264a]">
      <header className="border-b border-[#e8e0ce] bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4"><Link href="/" className="flex items-center gap-2 font-bold text-lg"><Image src="/cramgineer-mark.svg" alt="Cramgineer logo" width={38} height={38} priority className="h-[38px] w-[38px]"/>Cramgineer</Link><Link href="/" className="flex items-center gap-2 text-sm text-[#73776c] hover:text-black"><ArrowLeft size={16}/> All schemes</Link></div></header>
      <div className="mx-auto max-w-5xl px-5 py-12">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#a17b00]">VTU curriculum</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">{scheme} Scheme</h1>
        <p className="mt-3 text-sm text-[#66718a]">Choose an available semester to explore its subjects and study notes.</p>
        {!semesters?.length ? (
          <div className="mt-8 rounded-2xl border border-[#e8e0ce] bg-white p-8 text-sm text-[#66718a]">No semesters have been published for this scheme yet.</div>
        ) : (
          <SchemeSubjectBrowser
            semesters={(semesters ?? []).map(({ id, semester_number, name }) => ({ id, semester_number, name }))}
            subjects={(subjects ?? []).map(({ id, semester_id, title, subject_code, description }) => ({ id, semester_id, title, subject_code, description }))}
          />
        )}
      </div>
    </main>
  );
}
