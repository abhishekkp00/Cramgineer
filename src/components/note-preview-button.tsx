"use client";

import { useState } from "react";
import { Eye, LoaderCircle, X } from "lucide-react";

export default function NotePreviewButton({ noteId }: { noteId: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  function showPreview() {
    setFailed(false);
    setLoading(true);
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={showPreview}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dcd4c2] bg-white px-4 py-2.5 text-xs font-bold text-[#14264a] transition hover:border-[#d8a900] hover:bg-[#fffaf0]"
      >
        <Eye size={15} /> Preview
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#101a30]/75 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="note-preview-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#e8e0ce] bg-[#fffdf8] shadow-2xl">
            <header className="flex items-center justify-between gap-3 border-b border-[#e8e0ce] px-4 py-3 sm:px-6">
              <div>
                <h2 id="note-preview-title" className="font-black text-[#14264a]">Free note preview</h2>
                <p className="mt-0.5 text-xs text-[#66718a]">Only the first two pages are available here.</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close preview" className="grid h-9 w-9 place-items-center rounded-full border border-[#e8e0ce] text-[#66718a] hover:bg-[#f5f1e8]">
                <X size={18}/>
              </button>
            </header>

            <div className="relative min-h-[55vh] flex-1 bg-[#e9e9e6]">
              {loading && !failed && (
                <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-[#f7f7f2] text-sm font-semibold text-[#66718a]">
                  <LoaderCircle size={18} className="animate-spin"/> Preparing your preview...
                </div>
              )}
              {failed && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#f7f7f2] px-6 text-center">
                  <p className="font-bold text-[#14264a]">Preview is temporarily unavailable.</p>
                  <p className="text-sm text-[#66718a]">Please try again in a moment.</p>
                  <button type="button" onClick={showPreview} className="mt-2 rounded-lg bg-[#14264a] px-4 py-2 text-sm font-bold text-white">Retry preview</button>
                </div>
              )}
              <iframe
                key={open ? noteId : "closed"}
                src={open ? `/api/notes/${noteId}/preview#toolbar=0&navpanes=0` : "about:blank"}
                title="First two pages of the study notes"
                className="h-[65vh] min-h-[55vh] w-full bg-white"
                onLoad={() => setLoading(false)}
                onError={() => { setLoading(false); setFailed(true); }}
              />
            </div>

            <footer className="flex flex-col gap-2 border-t border-[#e8e0ce] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs leading-5 text-[#66718a]">Like what you see? Purchase the full notes to unlock every page.</p>
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl bg-[#14264a] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#203b6d]">Close preview & purchase</button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
