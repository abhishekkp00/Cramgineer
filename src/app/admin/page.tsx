import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, FileText, GraduationCap, Plus, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AdminSubmitButton } from "@/components/admin-submit-button";
import { DeleteNoteForm } from "@/components/delete-note-form";
import { createNote, createSemester, createSubject, deleteNote, updateNote, updateSemester, updateSubject } from "./actions";

type SearchParams = Promise<{ success?: string; error?: string }>;

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const { data: profile } = await supabase.from("profiles").select("role,email,full_name").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/");

  const [{ count: semesterCount }, { count: subjectCount }, { count: noteCount }, { count: studentCount }, { data: semesters }, { data: subjects }, { data: notes }, { data: noteAssets }] = await Promise.all([
    supabase.from("semesters").select("*", { count: "exact", head: true }),
    supabase.from("subjects").select("*", { count: "exact", head: true }),
    supabase.from("notes").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("semesters").select("id,scheme,semester_number,name").order("scheme").order("semester_number"),
    supabase.from("subjects").select("id,title,subject_code,semester_id,description").order("title"),
    supabase.from("notes").select("id,title,description,content_type,note_type,module_number,price_paise,is_published,subject_id").order("created_at", { ascending: false }),
    supabase.from("note_assets").select("note_id,drive_file_id"),
  ]);

  const subjectById = new Map((subjects ?? []).map(s => [s.id, s]));
  const assetByNoteId = new Map((noteAssets ?? []).map(a => [a.note_id, a.drive_file_id]));
  const statCards = [
    { label: "Semesters", value: semesterCount ?? 0, icon: GraduationCap },
    { label: "Subjects", value: subjectCount ?? 0, icon: BookOpen },
    { label: "Notes", value: noteCount ?? 0, icon: FileText },
    { label: "Students", value: studentCount ?? 0, icon: ShieldCheck },
  ];

  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#20221f]">
      <header className="border-b border-[#e6e7de] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#20221f] text-[#d9f27a]"><BookOpen size={18}/></span>Cramgineer <span className="text-xs font-medium text-[#7c8e40]">ADMIN</span></Link>
          <div className="text-right"><p className="text-sm font-semibold">{profile.full_name || profile.email}</p><p className="text-xs text-[#777b70]">Administrator</p></div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-9">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#879b42]">Control centre</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Admin dashboard</h1><p className="mt-2 text-sm text-[#777b70]">Manage your VTU catalogue and published study material.</p></div><span className="rounded-full border border-[#dfe5cb] bg-white px-3 py-2 text-xs font-semibold text-[#71823a]">Signed in as admin</span></div>

        {params.success && <p role="status" className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{params.success}</p>}
        {params.error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{params.error}</p>}

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map(({label,value,icon:Icon})=><div key={label} className="rounded-2xl border border-[#e7e8df] bg-white p-5"><div className="flex items-center justify-between text-sm text-[#777b70]"><span>{label}</span><Icon size={18}/></div><p className="mt-3 text-3xl font-semibold">{value}</p></div>)}
        </section>

        <section className="mt-9 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#e7e8df] bg-white p-6">
            <div className="mb-5 flex items-center gap-2"><Plus size={18}/><h2 className="text-lg font-semibold">Add semester</h2></div>
            <form action={createSemester} className="space-y-4">
              <label className="block text-sm font-medium">VTU scheme<select name="scheme" required className="mt-1.5 w-full rounded-xl border border-[#dedfd5] bg-white px-3 py-2.5"><option value="2022">2022 Scheme</option><option value="2025">2025 Scheme</option></select></label><label className="block text-sm font-medium">Semester number<select name="semester_number" required className="mt-1.5 w-full rounded-xl border border-[#dedfd5] bg-white px-3 py-2.5"><option value="5">5th semester (2022 scheme)</option><option value="3">3rd semester (2025 scheme)</option></select></label>
              <label className="block text-sm font-medium">Display name<input name="name" required placeholder="e.g. Third Semester" className="mt-1.5 w-full rounded-xl border border-[#dedfd5] px-3 py-2.5 font-normal"/></label>
              <AdminSubmitButton pendingLabel="Saving semester..." className="rounded-xl bg-[#20221f] px-5 py-2.5 text-sm font-semibold text-white">Save semester</AdminSubmitButton>
            </form>
          </div>

          <div className="rounded-2xl border border-[#e7e8df] bg-white p-6">
            <div className="mb-5 flex items-center gap-2"><Plus size={18}/><h2 className="text-lg font-semibold">Add subject</h2></div>
            <form action={createSubject} className="space-y-4">
              <label className="block text-sm font-medium">Semester<select name="semester_id" required className="mt-1.5 w-full rounded-xl border border-[#dedfd5] bg-white px-3 py-2.5">{(semesters ?? []).map(s=><option key={s.id} value={s.id}>{s.scheme} Scheme · {s.name}</option>)}</select></label>
              <label className="block text-sm font-medium">Subject code<input name="subject_code" required placeholder="BCS501" className="mt-1.5 w-full rounded-xl border border-[#dedfd5] px-3 py-2.5 font-normal"/></label>
              <label className="block text-sm font-medium">Subject name<input name="title" required placeholder="Database Management Systems" className="mt-1.5 w-full rounded-xl border border-[#dedfd5] px-3 py-2.5 font-normal"/></label>
              <label className="block text-sm font-medium">Description <span className="text-[#888]">(optional)</span><input name="description" className="mt-1.5 w-full rounded-xl border border-[#dedfd5] px-3 py-2.5 font-normal"/></label>
              <AdminSubmitButton disabled={!semesters?.length} pendingLabel="Saving subject..." className="rounded-xl bg-[#20221f] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Save subject</AdminSubmitButton>
            </form>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-[#e7e8df] bg-white p-6">
          <div className="mb-5 flex items-center gap-2"><Plus size={18}/><h2 className="text-lg font-semibold">Publish notes</h2></div>
          <form action={createNote} className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium">Subject<select name="subject_id" required className="mt-1.5 w-full rounded-xl border border-[#dedfd5] bg-white px-3 py-2.5">{(subjects ?? []).map(s=><option key={s.id} value={s.id}>{s.subject_code} — {s.title}</option>)}</select></label>
            <label className="text-sm font-medium">Content category<select name="content_type" required className="mt-1.5 w-full rounded-xl border border-[#dedfd5] bg-white px-3 py-2.5"><option value="short_notes">Short notes</option><option value="cheat_sheet">Cheat sheets</option><option value="important_questions">Important questions (8–10 exam-focused questions)</option></select></label><label className="text-sm font-medium">Coverage<select name="note_type" className="mt-1.5 w-full rounded-xl border border-[#dedfd5] bg-white px-3 py-2.5"><option value="module">Individual module</option><option value="complete_subject">Complete subject</option></select></label>
            <label className="text-sm font-medium">Title<input name="title" required placeholder="Module 1 — Introduction" className="mt-1.5 w-full rounded-xl border border-[#dedfd5] px-3 py-2.5 font-normal"/></label>
            <label className="text-sm font-medium">Module number (1–10; used for module notes)<input name="module_number" type="number" min="1" max="10" defaultValue="1" className="mt-1.5 w-full rounded-xl border border-[#dedfd5] px-3 py-2.5 font-normal"/></label>
            <label className="text-sm font-medium">Price (INR)<input name="price_rupees" type="number" min="0" step="1" required placeholder="29" className="mt-1.5 w-full rounded-xl border border-[#dedfd5] px-3 py-2.5 font-normal"/></label>
            <label className="text-sm font-medium">Google Drive PDF link or file ID<input name="drive_file_id" required placeholder="Paste the private Google Drive link or file ID" className="mt-1.5 w-full rounded-xl border border-[#dedfd5] px-3 py-2.5 font-normal"/></label>
            <label className="text-sm font-medium md:col-span-2">Description <span className="text-[#888]">(optional)</span><textarea name="description" rows={2} className="mt-1.5 w-full rounded-xl border border-[#dedfd5] px-3 py-2.5 font-normal"/></label>
            <div className="md:col-span-2"><p className="mb-3 text-xs leading-5 text-[#777b70]">Paste the normal Google Drive file URL or its ID. Keep the PDF restricted (not public) and share it with the Google service-account email configured for Cramgineer. Students receive an account-verified access link after payment.</p><AdminSubmitButton disabled={!subjects?.length} pendingLabel="Publishing note..." className="rounded-xl bg-[#20221f] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">Publish note</AdminSubmitButton></div>
          </form>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#e7e8df] bg-white p-6"><h2 className="text-lg font-semibold">Manage semesters</h2>
            <div className="mt-3 divide-y divide-[#eeeeea]">{(semesters ?? []).map(s => <details key={s.id} className="py-3"><summary className="cursor-pointer text-sm font-semibold">{s.scheme} Scheme · {s.name} — Edit</summary>
              <form action={updateSemester} className="mt-3 grid gap-3"><input type="hidden" name="id" value={s.id}/>
                <label className="text-sm">Scheme<select name="scheme" defaultValue={s.scheme} className="mt-1 w-full rounded-xl border px-3 py-2"><option value="2022">2022</option><option value="2025">2025</option></select></label>
                <label className="text-sm">Semester number<select name="semester_number" defaultValue={String(s.semester_number)} className="mt-1 w-full rounded-xl border px-3 py-2"><option value="5">5</option><option value="3">3</option></select></label>
                <label className="text-sm">Display name<input name="name" required defaultValue={s.name} className="mt-1 w-full rounded-xl border px-3 py-2"/></label>
                <div className="flex flex-wrap items-center gap-3"><AdminSubmitButton pendingLabel="Saving changes..." className="w-fit rounded-xl bg-[#20221f] px-4 py-2 text-sm font-semibold text-white">Save changes</AdminSubmitButton><DeleteNoteForm noteId={note.id} action={deleteNote} /></div></form></details>)}</div>
          </div>
          <div className="rounded-2xl border border-[#e7e8df] bg-white p-6"><h2 className="text-lg font-semibold">Manage subjects</h2>
            <div className="mt-3 divide-y divide-[#eeeeea]">{(subjects ?? []).map(s => <details key={s.id} className="py-3"><summary className="cursor-pointer text-sm font-semibold">{s.subject_code} — {s.title} · Edit</summary>
              <form action={updateSubject} className="mt-3 grid gap-3"><input type="hidden" name="id" value={s.id}/>
                <label className="text-sm">Semester<select name="semester_id" defaultValue={s.semester_id} className="mt-1 w-full rounded-xl border px-3 py-2">{(semesters ?? []).map(sem=><option key={sem.id} value={sem.id}>{sem.scheme} Scheme · {sem.name}</option>)}</select></label>
                <label className="text-sm">Subject code<input name="subject_code" required defaultValue={s.subject_code} className="mt-1 w-full rounded-xl border px-3 py-2"/></label>
                <label className="text-sm">Subject name<input name="title" required defaultValue={s.title} className="mt-1 w-full rounded-xl border px-3 py-2"/></label>
                <label className="text-sm">Description<input name="description" defaultValue={s.description ?? ""} className="mt-1 w-full rounded-xl border px-3 py-2"/></label>
                <AdminSubmitButton pendingLabel="Saving changes..." className="w-fit rounded-xl bg-[#20221f] px-4 py-2 text-sm font-semibold text-white">Save changes</AdminSubmitButton></form></details>)}</div>
          </div>
        </section>
        <section className="mt-6 rounded-2xl border border-[#e7e8df] bg-white p-6"><h2 className="text-lg font-semibold">Manage published notes</h2>
          <div className="mt-4 divide-y divide-[#eeeeea]">
            {!notes?.length && <p className="py-6 text-sm text-[#777b70]">No notes published yet.</p>}
            {(notes ?? []).map(note=><details key={note.id} className="py-4">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">{note.title}</p><p className="mt-1 text-xs text-[#777b70]">{subjectById.get(note.subject_id)?.subject_code ?? "Subject"} · {note.content_type === "short_notes" ? "Short notes" : note.content_type === "cheat_sheet" ? "Cheat sheet" : "Important questions"} · {note.note_type === "module" ? "Module " + note.module_number : "Complete subject"} · Edit</p></div><div className="text-right"><p className="font-semibold">₹{(note.price_paise/100).toFixed(0)}</p><p className="text-xs text-[#778344]">{note.is_published ? "Published" : "Draft"}</p></div></summary>
              <form action={updateNote} className="mt-4 grid gap-3 rounded-xl bg-[#f8f8f4] p-4 md:grid-cols-2"><input type="hidden" name="id" value={note.id}/>
                <label className="text-sm">Subject<select name="subject_id" defaultValue={note.subject_id} required className="mt-1 w-full rounded-xl border bg-white px-3 py-2">{(subjects ?? []).map(s=><option key={s.id} value={s.id}>{s.subject_code} — {s.title}</option>)}</select></label>
                <label className="text-sm">Category<select name="content_type" defaultValue={note.content_type} className="mt-1 w-full rounded-xl border bg-white px-3 py-2"><option value="short_notes">Short notes</option><option value="cheat_sheet">Cheat sheets</option><option value="important_questions">Important questions</option></select></label>
                <label className="text-sm">Coverage<select name="note_type" defaultValue={note.note_type} className="mt-1 w-full rounded-xl border bg-white px-3 py-2"><option value="module">Individual module</option><option value="complete_subject">Complete subject</option></select></label>
                <label className="text-sm">Title<input name="title" required defaultValue={note.title} className="mt-1 w-full rounded-xl border bg-white px-3 py-2"/></label>
                <label className="text-sm">Module number<input name="module_number" type="number" min="1" max="10" defaultValue={note.module_number ?? 1} className="mt-1 w-full rounded-xl border bg-white px-3 py-2"/></label>
                <label className="text-sm">Price (INR)<input name="price_rupees" type="number" min="0" step="1" required defaultValue={note.price_paise/100} className="mt-1 w-full rounded-xl border bg-white px-3 py-2"/></label>
                <label className="text-sm md:col-span-2">Google Drive PDF link or file ID<input name="drive_file_id" required defaultValue={assetByNoteId.get(note.id) ?? ""} className="mt-1 w-full rounded-xl border bg-white px-3 py-2"/></label>
                <label className="text-sm md:col-span-2">Description<textarea name="description" rows={2} defaultValue={note.description ?? ""} className="mt-1 w-full rounded-xl border bg-white px-3 py-2"/></label>
                <AdminSubmitButton pendingLabel="Saving changes..." className="w-fit rounded-xl bg-[#20221f] px-4 py-2 text-sm font-semibold text-white">Save changes</AdminSubmitButton></form></details>)}
          </div>
        </section>
        <p className="mt-8 text-center text-xs text-[#898c84]">Cramgineer · Admin access is checked on the server for every dashboard request and write action.</p>
      </div>
    </main>
  );
}
