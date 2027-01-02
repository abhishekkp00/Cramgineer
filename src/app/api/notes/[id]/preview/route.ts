import { NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { downloadPrivateDrivePdf } from "@/lib/google-drive";

export const runtime = "nodejs";
export const maxDuration = 30;

const BUCKET = "note-previews";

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

  const admin = createAdminClient();
  const previewPath = `${id}.pdf`;

  // Reuse the already generated two-page preview where available.
  const { data: savedPreview, error: previewLookupError } = await admin.storage
    .from(BUCKET)
    .download(previewPath);

  if (!previewLookupError && savedPreview) {
    return new NextResponse(await savedPreview.arrayBuffer(), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="cramgineer-preview-${id}.pdf"`,
        "Cache-Control": "public, max-age=300, s-maxage=300",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, noarchive",
      },
    });
  }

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
    const previewBytes = await previewPdf.save();

    const { error: uploadError } = await admin.storage
      .from(BUCKET)
      .upload(previewPath, Buffer.from(previewBytes), {
        contentType: "application/pdf",
        cacheControl: "3600",
        upsert: true,
      });

    if (uploadError) {
      console.error("Note preview storage failed:", uploadError.message);
      return NextResponse.json({ error: "Could not prepare the preview. Please try again." }, { status: 503 });
    }

    return new NextResponse(Buffer.from(previewBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="cramgineer-preview-${id}.pdf"`,
        "Cache-Control": "public, max-age=300, s-maxage=300",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, noarchive",
      },
    });
  } catch (error) {
    console.error("Two-page note preview generation failed:", error);
    return NextResponse.json(
      { error: "Could not generate a preview from this PDF. Check that the source is a readable, unencrypted PDF." },
      { status: 422 }
    );
  }
}
