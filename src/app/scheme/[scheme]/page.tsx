import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, ArrowRight, GraduationCap } from "lucide-react";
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
    return <main className="min-h-screen bg-[#f7f7f2] px-5 py-16 text-center"><p>Could not load this scheme right now. Please try again.</p></main>;
  }

  const semesterIds = (semesters ?? []).map((semester) => semester.id);
  const { data: subjects } = semesterIds.length
    ? await supabase.from("subjects").select("id,semester_id,title,subject_code,description").in("semester_id", semesterIds).eq("is_published", true).order("title")
    : { data: [] as { id: string; semester_id: string; title: string; subject_code: string; description: string | null }[] };

  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#20221f]">
      <header className="border-b border-[#e6e7de] bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4"><Link href="/" className="flex items-center gap-2 font-bold text-lg"><Image src="/cramgineer-mark.svg" alt="Cramgineer logo" width={38} height={38} priority className="h-[38px] w-[38px]"/>Cramgineer</Link><Link href="/" className="flex items-center gap-2 text-sm text-[#73776c] hover:text-black"><ArrowLeft size={16}/> All schemes</Link></div></header>
      <div className="mx-auto max-w-5xl px-5 py-12">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#879b42]">VTU curriculum</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">{scheme} Scheme</h1>
        <p className="mt-3 text-sm text-[#777b70]">Choose an available semester to explore its subjects and study notes.</p>
        {!semesters?.length && <div className="mt-8 rounded-2xl border border-[#e7e8df] bg-white p-8 text-sm text-[#777b70]">No semesters have been published for this scheme yet.</div>}
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {(semesters ?? []).map((semester) => {
            const semesterSubjects = (subjects ?? []).filter((subject) => subject.semester_id === semester.id);
            return <section key={semester.id} className="rounded-2xl border border-[#e7e8df] bg-white p-6">
              <div className="flex items-start justify-between"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#eff2e5] text-[#778b3d]"><GraduationCap size={21}/></div><span className="rounded-full bg-[#f1f4e8] px-3 py-1 text-xs font-semibold text-[#74833e]">{semesterSubjects.length} subjects</span></div>
              <h2 className="mt-5 text-xl font-semibold">{semester.name}</h2>
              <p className="mt-1 text-sm text-[#777b70]">Semester {semester.semester_number}</p>
              <div className="mt-5 border-t border-[#eeeeea] pt-4">
                {!semesterSubjects.length ? <p className="text-sm text-[#85887f]">Subjects will be added soon.</p> : <ul className="space-y-3">{semesterSubjects.map(subject=><li key={subject.id}><Link href={`/subject/${subject.id}`} className="flex items-start justify-between gap-3 text-sm hover:text-[#778b3d]"><div><p className="font-semibold">{subject.title}</p><p className="mt-0.5 text-xs text-[#85887f]">{subject.subject_code}</p></div><ArrowRight size={16} className="mt-1 shrink-0 text-[#879b42]"/></Link></li>)}</ul>}
              </div>
            </section>;
          })}
        </div>
      </div>
    </main>
  );
}
