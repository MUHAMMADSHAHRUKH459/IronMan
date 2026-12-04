"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type CheckInResult = {
  error: string | null;
  status?: "checked_in" | "already";
  checkedInAt?: string;
};

export async function checkIn(memberId: string): Promise<CheckInResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("check_in_member", { p_member_id: memberId });

  if (error) return { error: error.message };

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.out_status) return { error: "Check-in failed. Please try again." };

  revalidatePath("/attendance");
  return { error: null, status: row.out_status, checkedInAt: row.out_checked_in_at };
}

/** Owner only (enforced by the database). */
export async function undoCheckIn(attendanceId: string): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("attendance")
    .delete()
    .eq("id", attendanceId)
    .select("id");

  if (error) return { error: error.message };
  if (!data?.length) return { error: "Only the owner can remove a check-in." };

  revalidatePath("/attendance");
  return { error: null };
}
