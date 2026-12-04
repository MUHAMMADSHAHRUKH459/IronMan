import { Banknote, CalendarDays, Plus } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card, StatCard } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPKR } from "@/lib/utils";
import type { PaymentRow } from "@/types/db";

const methodLabel: Record<PaymentRow["method"], string> = {
  cash: "Cash",
  jazzcash: "JazzCash",
  easypaisa: "Easypaisa",
  bank: "Bank",
};

type RecentPayment = PaymentRow & { member_id: string };

export default async function FeesPage() {
  const supabase = await createClient();

  const [summaryRes, paymentsRes] = await Promise.all([
    supabase.rpc("collection_summary"),
    supabase
      .from("payments")
      .select("id, member_id, amount, method, months_covered, paid_at, receipt_no, is_reversed")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const summary = (Array.isArray(summaryRes.data) ? summaryRes.data[0] : summaryRes.data) as
    | { today_total: number; today_count: number; month_total: number }
    | null;
  const payments = (paymentsRes.data ?? []) as RecentPayment[];

  const memberIds = [...new Set(payments.map((p) => p.member_id))];
  const { data: memberRows } = memberIds.length
    ? await supabase.from("members").select("id, name, member_code").in("id", memberIds)
    : { data: [] };
  const members = new Map(
    ((memberRows ?? []) as { id: string; name: string; member_code: string }[]).map((m) => [m.id, m])
  );

  return (
    <>
      <PageHeader
        title="Fees"
        description="Collections and recent payments"
        actions={
          <Link href="/fees/new" className={buttonClasses()}>
            <Plus className="size-4" /> Receive Fee
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <StatCard
          label="Today's collection"
          value={formatPKR(summary?.today_total ?? 0)}
          hint={`${summary?.today_count ?? 0} payments`}
          icon={<Banknote className="size-5" />}
        />
        <StatCard
          label="This month"
          value={formatPKR(summary?.month_total ?? 0)}
          hint="Reversed payments excluded"
          icon={<CalendarDays className="size-5" />}
        />
      </div>

      <h2 className="mb-3 mt-8 font-semibold">Recent payments</h2>
      {paymentsRes.error ? (
        <Card className="text-sm text-danger">Could not load payments: {paymentsRes.error.message}</Card>
      ) : payments.length === 0 ? (
        <Card className="py-10 text-center text-sm text-muted-foreground">
          No payments yet. Receive the first fee to get started.
        </Card>
      ) : (
        <Card className="divide-y overflow-hidden p-0">
          {payments.map((p) => {
            const m = members.get(p.member_id);
            return (
              <Link
                key={p.id}
                href={`/fees/${p.id}`}
                className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-muted/60"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {m?.name ?? "Member"}
                    {p.is_reversed && (
                      <Badge tone="danger" className="ml-2">
                        Reversed
                      </Badge>
                    )}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {p.receipt_no} · {formatDate(p.paid_at)} · {methodLabel[p.method]}
                    {p.months_covered > 1 ? ` · ${p.months_covered} months` : ""}
                  </p>
                </div>
                <span
                  className={
                    p.is_reversed
                      ? "shrink-0 font-semibold text-muted-foreground line-through"
                      : "shrink-0 font-semibold"
                  }
                >
                  {formatPKR(p.amount)}
                </span>
              </Link>
            );
          })}
        </Card>
      )}
    </>
  );
}
