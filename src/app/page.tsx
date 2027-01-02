import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpenText, Check, ShieldCheck, Sparkles } from "lucide-react";
import GoogleSignInButton from "@/components/google-sign-in-button";

const schemes = [
  { year: "2022", detail: "For students following the 2022 VTU curriculum.", semester: "5th semester", href: "/scheme/2022", stamp: "2022 SCHEME" },
  { year: "2025", detail: "For students following the 2025 VTU curriculum.", semester: "3rd semester", href: "/scheme/2025", stamp: "2025 SCHEME" },
];

const sampleLines = [
  "Object-oriented programming",
  "A class is a blueprint for objects.",
  "Encapsulation keeps data protected.",
  "Inheritance supports code reuse.",
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fbf8f0] text-[#14264a]">
      <header className="relative z-10 border-b border-[#e8e0ce] bg-[#fffdf8]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Link href="/" aria-label="Cramgineer home" className="flex items-center gap-2.5">
            <Image src="/cramgineer-mark.svg" alt="Cramgineer" width={46} height={46} priority className="h-[46px] w-[46px]"/>
            <span className="text-xl font-black tracking-[-.045em]">cramgineer<span className="text-[#e8b900]">.</span></span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#52617b] md:flex">
            <a href="#catalog" className="transition hover:text-[#d49d00]">Browse notes</a>
            <a href="#how-it-works" className="transition hover:text-[#d49d00]">How it works</a>
          </nav>
          <GoogleSignInButton />
        </div>
      </header>

      <section className="relative mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-16 md:grid-cols-[1.02fr_.98fr] md:items-center md:pb-28 md:pt-24">
        <div className="pointer-events-none absolute -left-48 top-10 h-96 w-96 rounded-full bg-[#f7df8d]/25 blur-3xl"/>
        <div className="relative">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e8d9a7] bg-[#fff9e7] px-4 py-2 text-xs font-bold uppercase tracking-[.12em] text-[#866500]"><Sparkles size={14}/> Made for VTU students</div>
          <h1 aria-label="Exam ahead? Get exam-ready. Big syllabus? Break it down. Meet Cramgineer. Make every page count." className="hero-headline max-w-2xl text-[3.2rem] font-black leading-[1.02] tracking-[-.065em] sm:text-6xl md:text-[4.3rem]">
            <span className="hero-headline-track">
              <span className="hero-headline-slide">Exam ahead?<span className="block text-[#d8a900]">Get exam-ready.</span></span>
              <span className="hero-headline-slide">Big syllabus?<span className="block text-[#d8a900]">Break it down.</span></span>
              <span className="hero-headline-slide">Meet Cramgineer.<span className="block text-[#d8a900]">Make every page count.</span></span>
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#5c6880] md:text-lg">Clear, carefully arranged study notes that make tough topics easier to understand and revision easier to manage.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#catalog" className="inline-flex items-center gap-2 rounded-xl bg-[#14264a] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_-10px_rgba(20,38,74,.7)] transition hover:-translate-y-0.5 hover:bg-[#203b6d]">Find your notes <ArrowRight size={17}/></a>
            <a href="#how-it-works" className="rounded-xl border border-[#dcd4c2] bg-white/70 px-6 py-3.5 text-sm font-bold text-[#14264a] transition hover:border-[#d8a900]">How it works</a>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#68748a]">
            <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-[#b58b00]"/> Module-wise resources</span>
            <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-[#b58b00]"/> Secure PDF access</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[490px]">
          <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#f4d66f]/35 blur-2xl"/>
          <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-[#dce4f1] blur-2xl"/>
          <div className="group/preview relative rounded-[1.7rem] p-[1px] transition-all duration-500 ease-out hover:-translate-y-3 hover:rotate-0 hover:scale-[1.015] hover:shadow-[0_38px_90px_-34px_rgba(20,38,74,.42)] focus-within:-translate-y-2 motion-reduce:transform-none"><div className="pointer-events-none absolute -inset-1 rounded-[1.8rem] bg-[conic-gradient(from_180deg,#e7bd36,#fff2b8,#9db5df,#e7bd36)] opacity-0 blur-md transition-opacity duration-500 group-hover/preview:opacity-80"/><div className="relative rotate-[1.2deg] rounded-[1.7rem] border border-[#e6ddc9] bg-[#fffdf8] p-5 shadow-[0_28px_75px_-38px_rgba(28,39,61,.38)] transition-transform duration-500 ease-out group-hover/preview:rotate-0 sm:p-7">
            <div className="flex items-center justify-between border-b border-[#e9e2d3] pb-4">
              <div><p className="text-[10px] font-black uppercase tracking-[.2em] text-[#a18425]">A look inside</p><h2 className="mt-1 text-lg font-black">Study notes, made clear.</h2></div>
              <Image src="/cramgineer-mark.svg" alt="" width={36} height={36}/>
            </div>
            <div className="relative mt-5 overflow-hidden rounded-xl border border-[#dfe6ef] bg-[#fffefa] px-5 py-5">
              <div className="absolute inset-0 opacity-70" style={{backgroundImage:"repeating-linear-gradient(to bottom, transparent 0, transparent 30px, #dbe7f2 31px, transparent 32px)"}}/>
              <div className="relative">
                <div className="flex items-center justify-between text-[9px] font-black tracking-[.12em] text-[#14264a]"><span>CRAMGINEER</span><span>MODULE NOTES</span></div>
                <div className="mt-5 rounded-md border-b-2 border-[#14264a] pb-2 text-[17px] font-black leading-snug">Object-Oriented Programming</div>
                <p className="mt-4 text-[11px] font-bold text-[#d09e00]">1. Introduction</p>
                <div className="mt-2 space-y-[9px] text-[11px] italic leading-[1.6] text-[#263c69]">
                  {sampleLines.map(line=><p key={line}>{line}</p>)}
                </div>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-[#dce2eb] bg-white/80 p-2"><p className="text-[9px] font-bold text-[#a18425]">KEY IDEA</p><p className="mt-1 text-[10px] font-semibold">Classes and objects</p></div>
                  <div className="rounded-lg border border-[#dce2eb] bg-white/80 p-2"><p className="text-[9px] font-bold text-[#a18425]">REVISION</p><p className="mt-1 text-[10px] font-semibold">Short and structured</p></div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-[10px] font-bold text-[#66738a]"><span className="inline-flex items-center gap-1.5"><BookOpenText size={13}/> Built for focused revision</span><span>01 / 24</span></div>
          </div></div>
          <div className="absolute -bottom-5 right-2 rounded-xl border border-[#e8dfca] bg-white px-4 py-3 shadow-lg sm:-right-5"><p className="text-[10px] font-bold uppercase tracking-wider text-[#9a7a11]">Study with structure</p><p className="mt-1 text-xs font-bold text-[#14264a]">One module at a time.</p></div>
        </div>
      </section>

      <section id="catalog" className="border-y border-[#e8e0ce] bg-[#fffdf8] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-2xl"><p className="text-xs font-black uppercase tracking-[.2em] text-[#a17b00]">Choose your curriculum</p><h2 className="mt-3 text-3xl font-black tracking-[-.04em] md:text-4xl">Start with your VTU scheme.</h2><p className="mt-3 text-sm leading-6 text-[#66718a]">Pick the scheme you follow to see the available semesters, subjects, and study resources.</p></div>
          <div className="mt-9 grid gap-5 md:grid-cols-2">
            {schemes.map(scheme=><Link href={scheme.href} key={scheme.year} className="group relative overflow-hidden rounded-2xl border border-[#e6decd] bg-[#fbf8f0] p-6 transition duration-200 hover:-translate-y-1 hover:border-[#d8b73e] hover:shadow-[0_18px_40px_-28px_rgba(20,38,74,.35)] sm:p-8">
              <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full border-[22px] border-[#f3e7bd]/60 transition group-hover:scale-110"/>
              <div className="relative flex items-start justify-between"><div><span className="inline-flex rounded-md bg-[#f5e9bd] px-2.5 py-1 text-[10px] font-black tracking-[.14em] text-[#876700]">{scheme.stamp}</span><p className="mt-5 text-5xl font-black tracking-[-.07em]">{scheme.year}</p></div><span className="grid h-11 w-11 place-items-center rounded-full bg-[#14264a] text-white transition group-hover:translate-x-1"><ArrowRight size={18}/></span></div>
              <h3 className="relative mt-5 text-xl font-black">{scheme.year} Scheme</h3><p className="relative mt-2 max-w-sm text-sm leading-6 text-[#66718a]">{scheme.detail}</p>
              <div className="relative mt-7 flex items-center justify-between border-t border-[#e5ddca] pt-4 text-xs"><span className="font-semibold text-[#778198]">Currently listed: {scheme.semester}</span><span className="font-black text-[#9a7800]">Explore scheme ↗</span></div>
            </Link>)}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div className="max-w-2xl"><p className="text-xs font-black uppercase tracking-[.2em] text-[#a17b00]">A simple process</p><h2 className="mt-3 text-3xl font-black tracking-[-.04em] md:text-4xl">Find it. Get it. Study.</h2></div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {[["01","Choose your subject","Browse your scheme, semester, and subject."],["02","Complete payment","Pay securely through the available checkout."],["03","Open your material","Your verified purchase unlocks private PDF access."]].map(([n,t,d])=><div key={n} className="rounded-2xl border border-[#e8e0ce] bg-[#fffdf8] p-6"><p className="text-xs font-black tracking-[.16em] text-[#b58b00]">{n}</p><h3 className="mt-4 text-lg font-black">{t}</h3><p className="mt-2 text-sm leading-6 text-[#66718a]">{d}</p></div>)}
        </div>
        <div className="mt-8 flex items-center gap-3 rounded-xl border border-[#e7dfce] bg-white/70 p-4 text-xs leading-5 text-[#65718a]"><ShieldCheck size={19} className="shrink-0 text-[#b58b00]"/> Purchased material is available through private, account-verified links.</div>
      </section>

      <footer className="border-t border-[#e8e0ce] bg-[#14264a] text-white"><div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-xs text-[#c4cddd] sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2"><Image src="/cramgineer-mark.svg" alt="" width={30} height={30}/><span className="font-black text-white">cramgineer.</span></div><span>Study resources for your VTU journey.</span><span>© {new Date().getFullYear()} Cramgineer</span></div></footer>
    </main>
  );
}
