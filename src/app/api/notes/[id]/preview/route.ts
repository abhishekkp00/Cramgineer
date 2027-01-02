import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { downloadPrivateDrivePdf } from "@/lib/google-drive";

export const runtime = "nodejs";

const BUCKET = "note-previews";

async function addPreviewWatermark(bytes: Uint8Array, viewerLabel: string) {
  const pdf = await PDFDocument.load(bytes);
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const label = ("CRAMGINEER PREVIEW · " + viewerLabel).slice(0, 72);

  for (const page of pdf.getPages()) {
    const { width, height } = page.getSize();
    const fontSize = Math.max(15, Math.min(24, width / 25));
    const textWidth = font.widthOfTextAtSize(label, fontSize);
    const gapX = Math.max(100, textWidth * 0.35);
    const gapY = Math.max(65, fontSize * 3.2);

    // Repeated diagonal marks remain visible if a preview is photographed or captured.
    for (let y = -height; y < height * 1.8; y += gapY) {
      for (let x = -width; x < width * 1.8; x += textWidth + gapX) {
        page.drawText(label, {
          x,
          y,
          size: fontSize,
          font,
          rotate: degrees(32),
          color: rgb(0.68, 0.56, 0.24),
          opacity: 0.20,
        });
      }
    }
  }

  return Buffer.from(await pdf.save());
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: note } = await supabase
    .from("notes")
    .select("id")
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();

  if (!note) return NextResponse.json({ error: "Preview not found." }, { status: 404 });

  const { data: { user } } = await supabase.auth.getUser();
  let viewerLabel = "Guest";
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();
    viewerLabel = profile?.full_name?.trim() || "Signed-in student";
  }

  const admin = createAdminClient();
  const previewPath = id + ".pdf";
  let rawPreview: Uint8Array | null = null;

  // Cached source is private and contains only the extracted first two pages.
  const { data: savedPreview, error: previewLookupError } = await admin.storage
    .from(BUCKET)
    .download(previewPath);

  if (!previewLookupError && savedPreview) {
    rawPreview = new Uint8Array(await savedPreview.arrayBuffer());
  } else {
    const { data: asset, error: assetError } = await admin
      .from("note_assets")
      .select("drive_file_id")
      .eq("note_id", id)
      .maybeSingle();

    if (assetError || !asset?.drive_file_id) {
      console.error("Note preview asset lookup failed:", assetError?.message);
      return NextResponse.json({ error: "Preview is not configured for this note." }, { status: 404 });
    }

    try {
      const sourceResponse = await downloadPrivateDrivePdf(asset.drive_file_id);
      const sourceBytes = new Uint8Array(await sourceResponse.arrayBuffer());
      const sourcePdf = await PDFDocument.load(sourceBytes);
      const pageCount = sourcePdf.getPageCount();

      if (pageCount === 0) {
        return NextResponse.json({ error: "The uploaded PDF has no pages." }, { status: 422 });
      }

      const previewPdf = await PDFDocument.create();
      const previewPages = await previewPdf.copyPages(
        sourcePdf,
        Array.from({ length: Math.min(2, pageCount) }, (_, index) => index)
      );
      previewPages.forEach((page) => previewPdf.addPage(page));
      rawPreview = Buffer.from(await previewPdf.save());

      const { error: uploadError } = await admin.storage
        .from(BUCKET)
        .upload(previewPath, rawPreview, {
          contentType: "application/pdf",
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) {
        console.error("Private note preview cache failed:", uploadError.message);
        // The preview can still be returned securely without caching.
      }
    } catch (error) {
      console.error("Two-page note preview generation failed:", error);
      return NextResponse.json(
        { error: "Could not generate a preview from this PDF. Check that the source is a readable, unencrypted PDF." },
        { status: 422 }
      );
    }
  }

  if (!rawPreview) {
    return NextResponse.json({ error: "Preview source could not be loaded. Please retry." }, { status: 503 });
  }

  try {
    const watermarked = await addPreviewWatermark(rawPreview, viewerLabel);
    return new NextResponse(watermarked, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="cramgineer-preview-${id}.pdf"`,
        "Cache-Control": "private, no-store, max-age=0",
        "Pragma": "no-cache",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, noarchive",
      },
    });
  } catch (error) {
    console.error("Preview watermark generation failed:", error);
    return NextResponse.json({ error: "Could not secure the preview. Please try again." }, { status: 500 });
  }
}
