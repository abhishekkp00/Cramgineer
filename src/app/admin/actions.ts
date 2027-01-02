"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") redirect("/");
  return supabase;
}

export async function createSemester(formData: FormData) {
  const supabase = await requireAdmin();
  const semester_number = Number(formData.get("semester_number"));
  const scheme = String(formData.get("scheme") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!((scheme === "2022" && semester_number === 5) || (scheme === "2025" && semester_number === 3)) || !name) {
    redirect("/admin?error=Enter%20a%20valid%20semester");
  }
  const { error } = await supabase
    .from("semesters")
    .upsert(
      { scheme, semester_number, name, is_published: true },
      { onConflict: "scheme,semester_number" }
    );
  if (error) {
    console.error("Semester upsert failed:", error.message, error.code);
    redirect("/admin?error=Could%20not%20save%20semester");
  }
  revalidatePath("/admin");
  redirect("/admin?success=Semester%20created");
}

export async function createSubject(formData: FormData) {
  const supabase = await requireAdmin();
  const semester_id = String(formData.get("semester_id") ?? "");
  const subject_code = String(formData.get("subject_code") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!semester_id || !subject_code || !title) redirect("/admin?error=Complete%20the%20subject%20fields");
  // Subject codes are unique within a semester, not across all schemes.
  const normalizedCode = subject_code.toUpperCase();
  const { data: existingSubject, error: lookupError } = await supabase
    .from("subjects")
    .select("id")
    .eq("semester_id", semester_id)
    .ilike("subject_code", normalizedCode)
    .maybeSingle();

  if (lookupError) {
    console.error("Subject duplicate check failed:", lookupError.message, lookupError.code);
    redirect("/admin?error=Could%20not%20validate%20subject%20code");
  }
  if (existingSubject) {
    redirect("/admin?error=This%20subject%20code%20already%20exists%20in%20the%20selected%20semester");
  }

  const { error } = await supabase.from("subjects").insert({
    semester_id,
    subject_code: normalizedCode,
    title,
    description: description || null,
    is_published: true,
  });
  if (error) {
    console.error("Subject creation failed:", error.message, error.code);
    if (error.code === "23505") {
      redirect("/admin?error=This%20subject%20code%20already%20exists%20in%20the%20selected%20semester");
    }
    redirect("/admin?error=Could%20not%20create%20subject");
  }
  revalidatePath("/admin");
  redirect("/admin?success=Subject%20created");
}

export async function createNote(formData: FormData) {
  const supabase = await requireAdmin();
  const subject_id = String(formData.get("subject_id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const content_type = String(formData.get("content_type") ?? "");
  const note_type = String(formData.get("note_type") ?? "");
  const moduleRaw = String(formData.get("module_number") ?? "");
  const priceRupees = Number(formData.get("price_rupees"));
  const driveInput = String(formData.get("drive_file_id") ?? "").trim();
  const driveMatch = driveInput.match(/(?:\/file\/d\/|[?&]id=)([a-zA-Z0-9_-]+)/);
  const drive_file_id = driveMatch?.[1] ?? driveInput;

  if (!subject_id || !title || !drive_file_id || !Number.isFinite(priceRupees) || priceRupees < 0 ||
      !["module", "complete_subject"].includes(note_type) ||
      !["short_notes", "cheat_sheet", "important_questions"].includes(content_type) ||
      (content_type === "important_questions" && priceRupees < 9)) {
    redirect("/admin?error=Check%20all%20note%20fields");
  }
  const module_number = note_type === "module" ? Number(moduleRaw) : null;
  if (note_type === "module" && (!Number.isInteger(module_number) || module_number! < 1 || module_number! > 10)) {
    redirect("/admin?error=Choose%20a%20valid%20module");
  }

  // Reject repeat submissions before creating another note or Drive asset record.
  // A retry with the same subject, title, category and coverage is treated as a duplicate.
  let duplicateQuery = supabase.from("notes")
    .select("id")
    .eq("subject_id", subject_id)
    .ilike("title", title)
    .eq("content_type", content_type)
    .eq("note_type", note_type);

  duplicateQuery = module_number === null
    ? duplicateQuery.is("module_number", null)
    : duplicateQuery.eq("module_number", module_number);

  const { data: existingNote, error: duplicateError } = await duplicateQuery.limit(1).maybeSingle();
  if (duplicateError) {
    console.error("Duplicate note check failed:", duplicateError.message, duplicateError.code);
    redirect("/admin?error=Could%20not%20check%20for%20an%20existing%20note");
  }
  if (existingNote) {
    redirect("/admin?error=This%20note%20already%20exists.%20Open%20Manage%20published%20notes%20to%20edit%20it");
  }

  const { data: existingAsset, error: driveLookupError } = await supabase
    .from("note_assets")
    .select("note_id")
    .eq("drive_file_id", drive_file_id)
    .limit(1)
    .maybeSingle();
  if (driveLookupError) {
    console.error("Drive file duplicate check failed:", driveLookupError.message, driveLookupError.code);
    redirect("/admin?error=Could%20not%20verify%20the%20Drive%20file");
  }
  if (existingAsset) {
    redirect("/admin?error=This%20Google%20Drive%20file%20is%20already%20attached%20to%20a%20note");
  }

  const { data: note, error } = await supabase.from("notes").insert({
    subject_id, title, description: description || null, content_type, note_type,
    module_number, price_paise: Math.round(priceRupees * 100), is_published: true,
  }).select("id").single();

  if (error || !note) redirect("/admin?error=Could%20not%20create%20note");
  const { error: assetError } = await supabase.from("note_assets").insert({ note_id: note.id, drive_file_id });
  if (assetError) {
    await supabase.from("notes").delete().eq("id", note.id);
    redirect("/admin?error=Could%20not%20save%20the%20private%20Drive%20file%20ID");
  }
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?success=Note%20published");
}


export async function updateSemester(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const scheme = String(formData.get("scheme") ?? "");
  const semester_number = Number(formData.get("semester_number"));
  const name = String(formData.get("name") ?? "").trim();
  if (!id || !name || !((scheme === "2022" && semester_number === 5) || (scheme === "2025" && semester_number === 3))) {
    redirect("/admin?error=Enter%20valid%20semester%20details");
  }
  const { error } = await supabase.from("semesters").update({ scheme, semester_number, name }).eq("id", id);
  if (error) {
    console.error("Semester update failed:", error.message, error.code);
    redirect("/admin?error=Could%20not%20update%20semester");
  }
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?success=Semester%20updated");
}

export async function updateSubject(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const semester_id = String(formData.get("semester_id") ?? "");
  const subject_code = String(formData.get("subject_code") ?? "").trim().toUpperCase();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!id || !semester_id || !subject_code || !title) redirect("/admin?error=Complete%20the%20subject%20fields");
  const { data: duplicate, error: lookupError } = await supabase.from("subjects")
    .select("id").eq("semester_id", semester_id).ilike("subject_code", subject_code).neq("id", id).maybeSingle();
  if (lookupError) {
    console.error("Subject update duplicate check failed:", lookupError.message, lookupError.code);
    redirect("/admin?error=Could%20not%20validate%20subject%20code");
  }
  if (duplicate) redirect("/admin?error=This%20subject%20code%20already%20exists%20in%20the%20selected%20semester");
  const { error } = await supabase.from("subjects")
    .update({ semester_id, subject_code, title, description: description || null }).eq("id", id);
  if (error) {
    console.error("Subject update failed:", error.message, error.code);
    redirect("/admin?error=Could%20not%20update%20subject");
  }
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?success=Subject%20updated");
}

export async function updateNote(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const subject_id = String(formData.get("subject_id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const content_type = String(formData.get("content_type") ?? "");
  const note_type = String(formData.get("note_type") ?? "");
  const moduleRaw = String(formData.get("module_number") ?? "");
  const priceRupees = Number(formData.get("price_rupees"));
  const driveInput = String(formData.get("drive_file_id") ?? "").trim();
  const driveMatch = driveInput.match(/(?:\/file\/d\/|[?&]id=)([a-zA-Z0-9_-]+)/);
  const drive_file_id = driveMatch?.[1] ?? driveInput;
  if (!id || !subject_id || !title || !drive_file_id || !Number.isFinite(priceRupees) || priceRupees < 0 ||
      !["module", "complete_subject"].includes(note_type) ||
      !["short_notes", "cheat_sheet", "important_questions"].includes(content_type) ||
      (content_type === "important_questions" && priceRupees < 9)) {
    redirect("/admin?error=Check%20all%20note%20fields");
  }
  const module_number = note_type === "module" ? Number(moduleRaw) : null;
  if (note_type === "module" && (!Number.isInteger(module_number) || module_number! < 1 || module_number! > 10)) {
    redirect("/admin?error=Choose%20a%20valid%20module");
  }

  const { error: previewCleanupError } = await createAdminClient().storage
    .from("note-previews")
    .remove([id + ".pdf"]);
  if (previewCleanupError) {
    console.error("Note preview cleanup failed:", previewCleanupError.message);
    redirect("/admin?error=Could%20not%20refresh%20the%20note%20preview");
  }

  const { error } = await supabase.from("notes").update({
    subject_id, title, description: description || null, content_type, note_type,
    module_number, price_paise: Math.round(priceRupees * 100),
  }).eq("id", id);
  if (error) {
    console.error("Note update failed:", error.message, error.code);
    redirect("/admin?error=Could%20not%20update%20note");
  }
  const { data: existingAsset, error: assetLookupError } = await supabase.from("note_assets")
    .select("note_id").eq("note_id", id).maybeSingle();
  if (assetLookupError) {
    console.error("Note asset lookup failed:", assetLookupError.message, assetLookupError.code);
    redirect("/admin?error=Could%20not%20verify%20the%20Drive%20file");
  }
  const assetResult = existingAsset
    ? await supabase.from("note_assets").update({ drive_file_id }).eq("note_id", id)
    : await supabase.from("note_assets").insert({ note_id: id, drive_file_id });
  if (assetResult.error) {
    console.error("Note asset update failed:", assetResult.error.message, assetResult.error.code);
    redirect("/admin?error=Could%20not%20update%20the%20private%20Drive%20file%20ID");
  }
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?success=Note%20updated");
}


export async function deleteNote(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) redirect("/admin?error=Invalid%20note%20selection");

  // Preserve purchase records and student entitlements. A note with any purchase
  // history must not be hard-deleted from the catalogue.
  const { data: purchase, error: purchaseError } = await supabase
    .from("purchases")
    .select("id,status")
    .eq("note_id", id)
    .limit(1)
    .maybeSingle();

  if (purchaseError) {
    console.error("Delete note purchase check failed:", purchaseError.message, purchaseError.code);
    redirect("/admin?error=Could%20not%20verify%20purchase%20history");
  }
  if (purchase) {
    redirect("/admin?error=Cannot%20delete%20a%20note%20with%20purchase%20history.%20Keep%20it%20for%20student%20records");
  }

  const { error: previewCleanupError } = await createAdminClient().storage
    .from("note-previews")
    .remove([id + ".pdf"]);
  if (previewCleanupError) {
    console.error("Deleted note preview cleanup failed:", previewCleanupError.message);
    redirect("/admin?error=Could%20not%20remove%20the%20public%20preview");
  }

  const { error } = await supabase.from("notes").delete().eq("id", id);
  if (error) {
    console.error("Note deletion failed:", error.message, error.code);
    redirect("/admin?error=Could%20not%20delete%20this%20note");
  }

  // note_assets is removed by its note_id ON DELETE CASCADE relationship.
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?success=Note%20deleted");
}
