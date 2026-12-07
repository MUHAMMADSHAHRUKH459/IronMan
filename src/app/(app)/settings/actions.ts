"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type SettingsState = { error: string | null; savedAt?: number };

export async function saveSettings(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const name = String(formData.get("name") ?? "").trim();
  const monthlyFee = Number.parseInt(String(formData.get("monthly_fee") ?? ""), 10);
  const ptFee = Number.parseInt(String(formData.get("pt_fee") ?? ""), 10);

  if (name.length < 2) return { error: "Enter the gym name." };
  if (!Number.isInteger(monthlyFee) || monthlyFee <= 0) return { error: "Enter a valid monthly fee." };
  if (!Number.isInteger(ptFee) || ptFee < 0) return { error: "Enter a valid personal training fee." };

  const supabase = await createClient();
  const { data: gym } = await supabase.from("gyms").select("id").maybeSingle();
  if (!gym) return { error: "Gym not found." };

  const { data, error } = await supabase
    .from("gyms")
    .update({ name, monthly_fee: monthlyFee, pt_fee: ptFee })
    .eq("id", gym.id)
    .select("id");

  if (error) return { error: error.message };
  if (!data?.length) return { error: "Only the owner can change settings." };

  revalidatePath("/", "layout");
  return { error: null, savedAt: Date.now() };
}
