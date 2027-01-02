"use client";

import { useEffect, useState } from "react";
import { Eye, LoaderCircle, X } from "lucide-react";

export default function NotePreviewButton({ noteId }: { noteId: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [obscured, setObscured] = useState(false);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (!open) { setObscured(false); return; }
    const obscure = () => setObscured(true);
    const reveal = () => setObscured(document.visibilityState !== "visible");
    const blockPrintShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "p") {
        event.preventDefault();
        setObscured(true);
      }
    };
    document.addEventListener("visibilitychange", reveal);
    window.addEventListener("blur", obscure);
    window.addEventListener("focus", reveal);
    window.addEventListener("keydown", blockPrintShortcut);
    return () => {
      document.removeEventListener("visibilitychange", reveal);
      window.removeEventListener("blur", obscure);
      window.removeEventListener("focus", reveal);
      window.removeEventListener("keydown", blockPrintShortcut);
    };
  }, [open]);

  async function showPreview() {
    setOpen(true);
    setLoading(true);
    setFailed(false);
    setErrorMessage("");
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });

    try {
      const response = await fetch(`/api/notes/${noteId}/preview`, { cache: "no-store" });
      if (!response.ok) {
        let message = "Preview request failed (HTTP " + response.status + ").";
        try {
          const details = await response.json();
          if (typeof details.error === "string") message = details.error;
        } catch {
          // Keep the HTTP status message if the server did not return JSON.
        }
        throw new Error(message);
      }
      const pdf = await response.blob();
      if (pdf.type && !pdf.type.includes("pdf")) throw new Error("Preview response was not a PDF");
      setPreviewUrl(URL.createObjectURL(pdf));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Preview request failed.");
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  function closePreview() {
    setOpen(false);
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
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
            if (event.target === event.currentTarget) closePreview();
          }}
        >
          <section className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#e8e0ce] bg-[#fffdf8] shadow-2xl">
            <header className="flex items-center justify-between gap-3 border-b border-[#e8e0ce] px-4 py-3 sm:px-6">
              <div>
                <h2 id="note-preview-title" className="font-black text-[#14264a]">Free note preview</h2>
                <p className="mt-0.5 text-xs text-[#66718a]">First two pages · Watermarked preview</p>
              </div>
              <button type="button" onClick={closePreview} aria-label="Close preview" className="grid h-9 w-9 place-items-center rounded-full border border-[#e8e0ce] text-[#66718a] hover:bg-[#f5f1e8]">
                <X size={18}/>
              </button>
            </header>

            <div className="preview-protected relative min-h-[55vh] flex-1 bg-[#e9e9e6]" onContextMenu={(event) => event.preventDefault()}>
              {loading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-[#f7f7f2] text-sm font-semibold text-[#66718a]">
                  <LoaderCircle size={18} className="animate-spin"/> Preparing your preview...
                </div>
              )}
              {failed && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#f7f7f2] px-6 text-center">
                  <p className="font-bold text-[#14264a]">Preview is temporarily unavailable.</p>
                  <p className="max-w-lg text-sm text-[#66718a]">{errorMessage || "Please try again in a moment."}</p>
                  <button type="button" onClick={showPreview} className="mt-2 rounded-lg bg-[#14264a] px-4 py-2 text-sm font-bold text-white">Retry preview</button>
                </div>
              )}
              {previewUrl && <iframe src={previewUrl + "#toolbar=0&navpanes=0"} title="Watermarked first two pages of the study notes" className="h-[65vh] min-h-[55vh] w-full bg-white"/>
              }
            </div>

            <footer className="flex flex-col gap-2 border-t border-[#e8e0ce] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs leading-5 text-[#66718a]">Like what you see? Purchase the full notes to unlock every page.</p>
              <button type="button" onClick={closePreview} className="rounded-xl bg-[#14264a] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#203b6d]">Back to purchase options</button>
            </footer>
          </section>
          {obscured && <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center gap-2 bg-black px-6 text-center text-white"><span className="text-lg font-black tracking-[.18em]">PREVIEW HIDDEN</span><span className="text-sm text-white/70">Return to this tab to continue viewing.</span></div>}
        </div>
      )}
    </>
  );
}
