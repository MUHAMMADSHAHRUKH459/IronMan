"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { applyPhotoChange } from "@/lib/member-photo";
import { getMyRole } from "@/lib/role";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";

export type FormState = { error: string | null };

export async function createMember(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const fatherName = String(formData.get("father_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").replace(/\D/g, "");
  const joinDate = String(formData.get("join_date") ?? "") || todayISO();
  const hasPT = formData.get("has_pt") === "on";
  const trainerId = String(formData.get("trainer_id") ?? "");

  if (name.length < 2) return { error: "Enter the member's name." };
  if (phone.length < 10 || phone.length > 13) {
    return { error: "Enter a valid phone number (e.g. 03001234567)." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(joinDate)) {
    return { error: "Join date is not valid." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .insert({
      name,
      father_name: fatherName || null,
      phone,
      join_date: joinDate,
      paid_until: joinDate, // no fee paid yet
      has_pt: hasPT,
      trainer_id: hasPT && trainerId ? trainerId : null,
    })
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === "42501") {
      return { error: "Your role cannot add members." };
    }
    return { error: `Could not save member. ${error?.message ?? ""}`.trim() };
  }

  await applyPhotoChange(supabase, data.id, formData); // a failed photo never blocks saving the member

  revalidatePath("/members");
  redirect(`/members/${data.id}`);
}

export async function updateMember(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const fatherName = String(formData.get("father_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").replace(/\D/g, "");
  const hasPT = formData.get("has_pt") === "on";
  const trainerId = String(formData.get("trainer_id") ?? "");

  if (!id) return { error: "Member not found." };
  if (name.length < 2) return { error: "Enter the member's name." };
  if (phone.length < 10 || phone.length > 13) {
    return { error: "Enter a valid phone number (e.g. 03001234567)." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .update({
      name,
      father_name: fatherName || null,
      phone,
      has_pt: hasPT,
      trainer_id: hasPT && trainerId ? trainerId : null,
    })
    .eq("id", id)
    .select("id");

  if (error) return { error: `Could not save changes. ${error.message}` };
  if (!data?.length) return { error: "You are not allowed to edit this member." };

  const photoError = await applyPhotoChange(supabase, id, formData);
  if (photoError) return { error: `Details saved, but the photo failed: ${photoError}` };

  revalidatePath("/members");
  revalidatePath(`/members/${id}`);
  redirect(`/members/${id}`);
}

export async function deleteMember(id: string): Promise<{ error: string | null }> {
  if ((await getMyRole()) !== "owner") return { error: "Only the owner can delete members." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .update({ is_archived: true })
    .eq("id", id)
    .select("id");

  if (error) return { error: error.message };
  if (!data?.length) return { error: "Member not found." };

  revalidatePath("/members");
  revalidatePath("/dashboard");
  revalidatePath("/reminders");
  redirect("/members");
}
