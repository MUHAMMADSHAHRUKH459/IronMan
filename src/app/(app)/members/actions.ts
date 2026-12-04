"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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

  if (name.length < 2) return { error: "Enter the member name." };
  if (phone.length < 10 || phone.length > 13) {
    return { error: "Enter a valid phone number (for example, 03001234567)." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(joinDate)) {
    return { error: "The join date is invalid." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .insert({
      name,
      father_name: fatherName || null,
      phone,
      join_date: joinDate,
      paid_until: joinDate, // no fee has been paid yet
      has_pt: hasPT,
      trainer_id: hasPT && trainerId ? trainerId : null,
    })
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === "42501") {
      return { error: "Your role does not allow you to add members." };
    }
    return { error: `The member could not be saved. ${error?.message ?? ""}`.trim() };
  }

  revalidatePath("/members");
  redirect(`/members/${data.id}`);
}