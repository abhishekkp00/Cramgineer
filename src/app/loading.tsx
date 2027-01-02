import Image from "next/image";

function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-[#e9e5da] ${className}`} />;
}

export default function Loading() {
  return (
    <main aria-busy="true" aria-label="Loading page" className="min-h-screen bg-[#fbf8f0] text-[#14264a]">
      <header className="border-b border-[#e8e0ce] bg-[#fffdf8]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Image src="/cramgineer-mark.svg" alt="" width={40} height={40} priority />
            <span className="text-lg font-black tracking-tight">cramgineer<span className="text-[#d8a900]">.</span></span>
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="hidden h-3 w-20 sm:block" />
            <Skeleton className="h-9 w-24 rounded-full" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
        <div className="mb-8 space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-9 w-2/3 max-w-lg sm:h-11" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>

        <section className="rounded-2xl border border-[#e8e0ce] bg-[#fffdf8] p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Skeleton className="h-11 flex-1 rounded-xl" />
            <Skeleton className="h-11 w-full rounded-xl sm:w-44" />
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <article key={item} className="rounded-2xl border border-[#e8e0ce] bg-[#fffdf8] p-5">
              <div className="flex items-start justify-between">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="mt-5 h-4 w-4/5" />
              <Skeleton className="mt-3 h-3 w-2/5" />
              <Skeleton className="mt-5 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-4/5" />
              <div className="mt-6 flex items-center justify-between border-t border-[#eee7d9] pt-4">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-9 w-28 rounded-xl" />
              </div>
            </article>
          ))}
        </section>

        <p role="status" className="mt-8 text-center text-xs font-medium text-[#7a8497]">Preparing your study space…</p>
      </div>
    </main>
  );
}
