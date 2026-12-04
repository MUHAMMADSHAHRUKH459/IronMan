"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { PickerMember } from "@/types/db";

export type FormState = { error: string | null };

const METHODS = ["cash", "jazzcash", "easypaisa", "bank"];

/** Used by the member picker on the "Receive fee" screen. */
export async function searchMembers(query: string): Promise<PickerMember[]> {
  const q = query.replace(/[%,()*\\"]/g, " ").trim().slice(0, 50);
  if (q.length < 2) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("members")
    .select("id, member_code, name, phone, paid_until, has_pt")
    .eq("is_archived", false)
    .or(`name.ilike.%${q}%,phone.ilike.%${q}%,member_code.ilike.%${q}%`)
    .order("name")
    .limit(8);

  return (data ?? []) as PickerMember[];
}

export async function receiveFee(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const memberId = String(formData.get("member_id") ?? "");
  const amount = Number.parseInt(String(formData.get("amount") ?? ""), 10);
  const months = Number.parseInt(String(formData.get("months") ?? "1"), 10);
  const method = String(formData.get("method") ?? "cash");
  const note = String(formData.get("note") ?? "").trim();

  if (!Number.isInteger(amount) || amount <= 0) return { error: "Enter a valid amount." };
  if (!Number.isInteger(months) || months < 1 || months > 24) {
    return { error: "Months must be between 1 and 24." };
  }
  if (!METHODS.includes(method)) return { error: "Choose a payment method." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("receive_fee", {
    p_member_id: memberId,
    p_amount: amount,
    p_method: method,
    p_months: months,
    p_note: note || null,
  });

  if (error) {
    if (error.code === "42501") {
      return { error: "Your role is not allowed to receive fees." };
    }
    return { error: error.message };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.out_payment_id) return { error: "Payment was not saved. Please try again." };

  revalidatePath("/fees");
  revalidatePath("/members");
  redirect(`/fees/${row.out_payment_id}`);
}

export async function reversePayment(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const paymentId = String(formData.get("payment_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();

  const supabase = await createClient();
  const { error } = await supabase.rpc("reverse_payment", {
    p_payment_id: paymentId,
    p_reason: reason,
  });

  if (error) return { error: error.message };

  revalidatePath("/fees");
  revalidatePath("/members");
  revalidatePath(`/fees/${paymentId}`);
  return { error: null };
}
