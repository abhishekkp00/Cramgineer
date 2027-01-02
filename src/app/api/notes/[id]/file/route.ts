import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { downloadPrivateDrivePdf } from "@/lib/google-drive";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const downloadRequested = new URL(request.url).searchParams.get("download") === "1";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in with the Google account that purchased this material." }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: purchase } = await admin
    .from("purchases")
    .select("id")
    .eq("student_id", user.id)
    .eq("note_id", id)
    .eq("status", "paid")
    .maybeSingle();
  if (!purchase) return NextResponse.json({ error: "This material is not available to your account. Purchase it first." }, { status: 403 });

  const { data: asset } = await admin
    .from("note_assets")
    .select("drive_file_id")
    .eq("note_id", id)
    .maybeSingle();
  if (!asset?.drive_file_id) return NextResponse.json({ error: "Material file is not configured." }, { status: 404 });

  try {
    const driveResponse = await downloadPrivateDrivePdf(asset.drive_file_id);
    return new NextResponse(driveResponse.body, {
      status: 200,
      headers: {
        "Content-Type": driveResponse.headers.get("content-type") ?? "application/pdf",
        "Content-Disposition": `${downloadRequested ? "attachment" : "inline"}; filename="cramgineer-${id}.pdf"`,
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Private material delivery failed:", error);
    return NextResponse.json({ error: "Could not retrieve the material. Please contact support." }, { status: 502 });
  }
}
