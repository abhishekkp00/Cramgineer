import { ArrowRight, BookOpen, FileText, Search, ShieldCheck, Sparkles } from "lucide-react";

const semesters = [
  { number: "03", name: "Third Semester", detail: "Core subjects and exam-ready notes", subjects: "Coming soon", href: "#catalog" },
  { number: "05", name: "Fifth Semester", detail: "Core subjects and exam-ready notes", subjects: "Coming soon", href: "#catalog" },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-[#e9e8e2] bg-[#fbfaf8]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <a href="#" className="flex items-center gap-2.5 font-bold tracking-tight text-xl">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#20221f] text-[#d9f27a]"><BookOpen size={19}/></span>
            cramgineer<span className="text-[#8b9e43]">.</span>
          </a>
          <nav className="hidden items-center gap-8 text-sm text-[#666960] md:flex">
            <a href="#catalog" className="hover:text-black">Explore notes</a>
            <a href="#how-it-works" className="hover:text-black">How it works</a>
          </nav>
          <button disabled className="rounded-full bg-[#20221f] px-5 py-2.5 text-sm font-semibold text-white opacity-70" title="Google sign-in will be enabled after authentication setup">
            Student login · coming soon
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-16 md:grid-cols-[1.05fr_.95fr] md:items-center md:pb-24 md:pt-24">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#e5e7d8] bg-white px-3.5 py-2 text-xs font-semibold text-[#68763c]"><Sparkles size={14}/> Made for VTU exam prep</div>
          <h1 className="max-w-xl text-5xl font-semibold leading-[1.08] tracking-[-0.055em] md:text-6xl">Study smarter.<br/><span className="text-[#879b42]">Write better.</span><br/>Stress less.</h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#6c7067]">Clear, structured and affordable notes to help you prepare for your VTU examinations — one module at a time.</p>
          <a href="#catalog" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#20221f] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#3c4135]">Explore notes <ArrowRight size={16}/></a>
          <p className="mt-4 text-xs text-[#898c84]">Starting with 3rd and 5th semester.</p>
        </div>
        <div className="relative">
          <div className="absolute -inset-5 rounded-[2rem] bg-[#eef0e5] blur-2xl"/>
          <div className="relative rounded-[1.7rem] border border-[#e8e9df] bg-white p-6 shadow-[0_24px_70px_-40px_rgba(30,35,20,.28)] md:p-8">
            <div className="flex items-center justify-between border-b border-[#efefe9] pb-5"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-[#899078]">Your study shelf</p><h2 className="mt-1 text-xl font-semibold">Exam essentials</h2></div><span className="rounded-full bg-[#f1f4e8] px-3 py-1.5 text-xs font-semibold text-[#74833e]">VTU</span></div>
            <div className="space-y-3 py-5">
              {[["Module-wise notes","Structured for quick revision","M1"],["Complete subject notes","All modules in one place","PDF"],["Previous year papers","Practice important questions","PYQ"]].map(([title,desc,tag])=><div key={title} className="flex items-center gap-4 rounded-2xl bg-[#fafaf7] p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#edf0e2] text-[#74833e]"><FileText size={19}/></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-[#85887f]">{desc}</p></div><span className="text-xs font-bold text-[#8a965c]">{tag}</span></div>)}
            </div>
            <div className="flex items-center gap-2 border-t border-[#efefe9] pt-5 text-xs text-[#777b70]"><ShieldCheck size={15} className="text-[#879b42]"/> Secure access to purchased notes</div>
          </div>
        </div>
      </section>

      <section id="catalog" className="border-y border-[#e9e8e2] bg-white py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#879b42]">The catalogue</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">Choose your semester.</h2><p className="mt-2 text-sm text-[#777b70]">Find the subject notes you need, without the clutter.</p></div><div className="flex items-center gap-2 rounded-full border border-[#e9e8e2] px-4 py-2.5 text-sm text-[#96988f]"><Search size={16}/> Search coming soon</div></div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {semesters.map((semester)=><a href={semester.href} key={semester.number} className="group rounded-2xl border border-[#e9e8e2] bg-[#fbfaf8] p-6 transition hover:-translate-y-1 hover:border-[#cdd6a9] hover:shadow-lg"><div className="flex items-start justify-between"><span className="text-5xl font-semibold tracking-[-.06em] text-[#d0d5bd]">{semester.number}</span><span className="grid h-10 w-10 place-items-center rounded-full border border-[#e4e6dc] bg-white transition group-hover:bg-[#20221f] group-hover:text-white"><ArrowRight size={17}/></span></div><h3 className="mt-8 text-xl font-semibold">{semester.name}</h3><p className="mt-2 text-sm text-[#777b70]">{semester.detail}</p><div className="mt-6 flex items-center justify-between border-t border-[#e8e8df] pt-4 text-xs text-[#85887f]"><span>{semester.subjects}</span><span className="font-semibold text-[#7e9040]">Explore semester</span></div></a>)}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-16">
        <div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#879b42]">Simple by design</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">From finding notes to focused revision.</h2></div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[["01","Find your subject","Browse your semester and choose a subject or module."],["02","Pay securely","Complete the UPI payment through the integrated provider."],["03","Access your PDF","Verified purchases unlock viewing and downloading."]].map(([n,t,d])=><div key={n} className="border-t border-[#dedfd5] pt-5"><p className="text-sm font-semibold text-[#879b42]">{n}</p><h3 className="mt-4 font-semibold">{t}</h3><p className="mt-2 text-sm leading-6 text-[#777b70]">{d}</p></div>)}
        </div>
      </section>

      <footer className="border-t border-[#e9e8e2] bg-white"><div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-7 text-xs text-[#85887f] sm:flex-row sm:items-center sm:justify-between"><span className="font-semibold text-[#30332b]">cr amgineer.</span><span>Notes for learning. Built for exam season.</span><span>© {new Date().getFullYear()} Cramgineer</span></div></footer>
    </main>
  );
}
