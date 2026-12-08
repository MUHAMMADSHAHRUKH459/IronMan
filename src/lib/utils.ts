import { GYM_TIMEZONE } from "./constants";

export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Aaj ki tareekh ("YYYY-MM-DD") gym ke timezone (Pakistan) ke hisab se. Server kahin bhi ho, din wahi rahega. */
export function todayISO(): string {
  const pakistanOffsetMs = 5 * 60 * 60 * 1000;
  return new Date(Date.now() + pakistanOffsetMs).toISOString().slice(0, 10);
}

/** Aaj ki tareekh Date ki shakal mein (din ki shuruaat). */
export function getToday(): Date {
  return parseDate(todayISO());
}

/** Kisi tareekh mein din jorna ya ghatana. */
export function addDaysISO(iso: string, days: number): string {
  const d = parseDate(iso);
  return toISODate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
}

/** Join date ke din se months aage jata hai. 31 ko join hua aur month mein 31 nahi, to mahine ka aakhri din. */
export function addMonthsClamped(date: Date, months: number): Date {
  const day = date.getDate();
  const result = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

/** from se to tak kitne din. to pehle ho to negative. */
export function daysBetween(from: Date, to: Date): number {
  const ms = startOfDay(to).getTime() - startOfDay(from).getTime();
  return Math.round(ms / 86400000);
}

export function formatPKR(amount: number): string {
  return `Rs ${amount.toLocaleString("en-PK")}`;
}

export function formatDate(iso: string): string {
  return parseDate(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Time wali cheezon ke liye (jaise attendance): "03 Dec, 06:10 am" */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: GYM_TIMEZONE,
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/** 1250000 -> "1.25M", 85000 -> "85k" (for chart axes) */
export function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${+(n / 1_000).toFixed(1)}k`;
  return String(n);
}

/** "2026-12-01" -> "Dec" */
export function formatMonthShort(iso: string): string {
  return parseDate(iso).toLocaleDateString("en-GB", { month: "short" });
}

/** "2026-12" -> "December 2026" */
export function formatMonthLong(ym: string): string {
  return parseDate(`${ym}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/** Time only, in the gym timezone: "06:10 am" */
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    timeZone: GYM_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/** 03001234567 -> https://wa.me/923001234567 (optionally with a ready-made message) */
export function whatsappLink(phone: string, text?: string): string {
  const digits = phone.replace(/\D/g, "");
  const international = digits.startsWith("0") ? "92" + digits.slice(1) : digits;
  const params = new URLSearchParams({ phone: international });
  if (text) params.set("text", text);
  return `https://api.whatsapp.com/send?${params.toString()}`;
}
