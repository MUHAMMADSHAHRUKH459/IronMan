import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "member-photos";

/** Uploads/removes a member's photo based on the submitted form. Returns an error message or null. */
export async function applyPhotoChange(
  supabase: SupabaseClient,
  memberId: string,
  formData: FormData
): Promise<string | null> {
  const file = formData.get("photo");
  const remove = formData.get("remove_photo") === "1";
  const hasNew = file instanceof File && file.size > 0;
  if (!hasNew && !remove) return null;

  const { data: m } = await supabase
    .from("members")
    .select("gym_id, photo_url")
    .eq("id", memberId)
    .maybeSingle();
  const member = m as { gym_id: string; photo_url: string | null } | null;
  if (!member) return "Member not found.";

  let newPath: string | null = null;
  if (hasNew) {
    if (file.size > 500 * 1024) return "Photo is too large.";
    newPath = `${member.gym_id}/${memberId}-${Date.now()}.jpg`;
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(newPath, file, { contentType: "image/jpeg", upsert: false });
    if (error) return `Photo upload failed: ${error.message}`;
  }

  const { error: updErr } = await supabase
    .from("members")
    .update({ photo_url: newPath })
    .eq("id", memberId);
  if (updErr) return `Photo could not be saved: ${updErr.message}`;

  if (member.photo_url) await supabase.storage.from(BUCKET).remove([member.photo_url]);
  return null;
}

/** Signed URL (valid 1 hour) for a stored photo path, or null. */
export async function photoUrl(supabase: SupabaseClient, path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}
