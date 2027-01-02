"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Search, SlidersHorizontal } from "lucide-react";

type Semester = { id: string; semester_number: number; name: string };
type Subject = { id: string; semester_id: string; title: string; subject_code: string; description: string | null };

export default function SchemeSubjectBrowser({ semesters, subjects }: { semesters: Semester[]; subjects: Subject[] }) {
  const [query, setQuery] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("all");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return subjects.filter((subject) => {
      const matchesTerm = !term || subject.title.toLowerCase().includes(term) || subject.subject_code.toLowerCase().includes(term) || (subject.description ?? "").toLowerCase().includes(term);
      return matchesTerm && (semesterFilter === "all" || subject.semester_id === semesterFilter);
    });
  }, [query, semesterFilter, subjects]);

  const grouped = semesters.map((semester) => ({
    semester,
    subjects: filtered.filter((subject) => subject.semester_id === semester.id),
  })).filter((group) => group.subjects.length > 0);

  return (
    <section className="mt-8">
      <div className="rounded-2xl border border-[#e8e0ce] bg-white p-4 shadow-[0_12px_35px_-32px_rgba(20,38,74,.4)] sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <label className="relative block">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8791a2]"/>
            <span className="sr-only">Search subjects</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by subject name or subject code…" className="h-12 w-full rounded-xl border border-[#e6e0d3] bg-[#fffdf8] pl-11 pr-4 text-sm text-[#14264a] outline-none transition placeholder:text-[#9aa2af] focus:border-[#c9a52b] focus:ring-2 focus:ring-[#f5e9bd]"/>
          </label>
          <label className="flex h-12 items-center gap-2 rounded-xl border border-[#e6e0d3] bg-[#fffdf8] px-3">
            <SlidersHorizontal size={16} className="shrink-0 text-[#9a7800]"/>
            <span className="sr-only">Filter by semester</span>
            <select value={semesterFilter} onChange={(event) => setSemesterFilter(event.target.value)} className="min-w-[145px] bg-transparent text-sm font-semibold text-[#42516c] outline-none">
              <option value="all">All semesters</option>
              {semesters.map((semester) => <option key={semester.id} value={semester.id}>{semester.name}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7a8497]">
          <span>{filtered.length} {filtered.length === 1 ? "subject" : "subjects"} found</span>
          {(query || semesterFilter !== "all") && <button type="button" onClick={() => { setQuery(""); setSemesterFilter("all"); }} className="font-bold text-[#987600] hover:text-[#14264a]">Clear filters</button>}
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[#dcd3c0] bg-[#fffdf8] px-6 py-12 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#f5e9bd] text-[#876700]"><Search size={20}/></div>
          <h2 className="mt-4 text-lg font-black">No matching subjects</h2>
          <p className="mt-2 text-sm text-[#7a8497]">Try another subject name or clear the filters.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {grouped.map(({ semester, subjects: semesterSubjects }) => (
            <section key={semester.id} className="overflow-hidden rounded-2xl border border-[#e8e0ce] bg-[#fffdf8]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee7d9] bg-white px-5 py-4 sm:px-6">
                <div><p className="text-[10px] font-black uppercase tracking-[.16em] text-[#a17b00]">Semester {semester.semester_number}</p><h2 className="mt-1 text-lg font-black">{semester.name}</h2></div>
                <span className="rounded-full bg-[#f5e9bd] px-3 py-1.5 text-xs font-bold text-[#876700]">{semesterSubjects.length} {semesterSubjects.length === 1 ? "subject" : "subjects"}</span>
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
                {semesterSubjects.map((subject) => (
                  <Link key={subject.id} href={`/subject/${subject.id}`} className="group flex min-h-[124px] items-start gap-3 rounded-xl border border-[#ece5d7] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#d5b64b] hover:shadow-[0_12px_28px_-22px_rgba(20,38,74,.45)]">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f7efd6] text-[#987600]"><BookOpen size={18}/></span>
                    <span className="min-w-0 flex-1"><span className="block text-[10px] font-black uppercase tracking-[.12em] text-[#9a7800]">{subject.subject_code}</span><span className="mt-1 block font-bold leading-snug text-[#14264a]">{subject.title}</span>{subject.description && <span className="mt-2 line-clamp-2 block text-xs leading-5 text-[#778198]">{subject.description}</span>}</span>
                    <ArrowRight size={16} className="mt-1 shrink-0 text-[#a17b00] transition group-hover:translate-x-1"/>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
