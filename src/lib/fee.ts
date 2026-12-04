import { FEE_GRACE_DAYS, GYM_FEE, PT_FEE } from "./constants";
import {
  addDaysISO,
  addMonthsClamped,
  daysBetween,
  getToday,
  parseDate,
  startOfDay,
  toISODate,
} from "./utils";
import type { MemberStatus } from "@/types";

/** Total monthly fee: gym fee plus PT fee when personal training is selected. */
export function monthlyFee(hasPT: boolean): number {
  return GYM_FEE + (hasPT ? PT_FEE : 0);
}

/** Calculate the next due date from the join date, using today or a later date. */
export function getNextDueDate(joinDate: string, today = getToday()): Date {
  const join = parseDate(joinDate);
  const todayStart = startOfDay(today);
  let months = 0;
  let due = join;
  while (due < todayStart) {
    months += 1;
    due = addMonthsClamped(join, months);
  }
  return due;
}

/** Date the fee will be valid until after paying `months` (same rule as receive_fee() in the database). */
export function previewValidUntil(
  paidUntil: string,
  months: number,
  todayIso: string
): string {
  const graceStart = addDaysISO(todayIso, -FEE_GRACE_DAYS);
  const baseIso = paidUntil >= graceStart ? paidUntil : todayIso;
  return toISODate(addMonthsClamped(parseDate(baseIso), months));
}

/** Return expired when paidUntil has passed, due when 3 days or less remain, and active otherwise. */
export function getMemberStatus(
  paidUntil: string,
  today = getToday()
): MemberStatus {
  const diff = daysBetween(today, parseDate(paidUntil));
  if (diff < 0) return "expired";
  if (diff <= 3) return "due";
  return "active";
}
