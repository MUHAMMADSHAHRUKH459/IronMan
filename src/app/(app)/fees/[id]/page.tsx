import { ArrowLeft, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/fees/PrintButton";
import ReversePayment from "@/components/fees/ReversePayment";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPKR, whatsappLink } from "@/lib/utils";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const methodLabel: Record<string, string> = {
  cash: "Cash",
  jazzcash: "JazzCash",
  easypaisa: "Easypaisa",
  bank: "Bank transfer",
};

interface PaymentFull {
  id: string;
  member_id: string;
  amount: number;
  method: string;
  months_covered: number;
  paid_at: string;
  receipt_no: string;
  received_by: string | null;
  note: string | null;
  valid_until: string | null;
  is_reversed: boolean;
  reverse_reason: string | null;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const { data: payData } = await supabase
    .from("payments")
    .select(
      "id, member_id, amount, method, months_covered, paid_at, receipt_no, received_by, note, valid_until, is_reversed, reverse_reason"
    )
    .eq("id", id)
    .maybeSingle();
  if (!payData) notFound();
  const payment = payData as PaymentFull;

  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;

  const [memberRes, gymRes, receiverRes, meRes] = await Promise.all([
    supabase.from("members").select("name, member_code, phone").eq("id", payment.member_id).maybeSingle(),
    supabase.from("gyms").select("name").maybeSingle(),
    payment.received_by
      ? supabase.from("profiles").select("full_name").eq("id", payment.received_by).maybeSingle()
      : Promise.resolve({ data: null }),
    userId
      ? supabase.from("profiles").select("role").eq("id", userId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const member = memberRes.data as { name: string; member_code: string; phone: string | null } | null;
  const gymName = (gymRes.data as { name: string } | null)?.name ?? "Gym";
  const receivedBy = (receiverRes.data as { full_name: string } | null)?.full_name ?? "—";
  const isOwner = (meRes.data as { role: string } | null)?.role === "owner";

  const message =
    `Hi ${member?.name ?? ""}, we received ${formatPKR(payment.amount)} at ${gymName} ` +
    `(receipt ${payment.receipt_no}).` +
    (payment.valid_until ? ` Your fee is valid until ${formatDate(payment.valid_until)}.` : "") +
    ` Thank you!`;

  return (
    <>
      <Link
        href="/fees"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground print:hidden"
      >
        <ArrowLeft className="size-4" /> Fees
      </Link>

      <div className="mx-auto max-w-md space-y-4">
        <Card className="space-y-4">
          <div className="text-center">
            <p className="text-lg font-bold tracking-tight">{gymName}</p>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Payment receipt</p>
          </div>

          <div className="rounded-xl bg-primary-soft py-4 text-center text-primary-soft-foreground">
            <p className="text-xs">Amount received</p>
            <p
              className={`text-3xl font-bold tracking-tight ${payment.is_reversed ? "line-through opacity-60" : ""}`}
            >
              {formatPKR(payment.amount)}
            </p>
            {payment.is_reversed && (
              <Badge tone="danger" className="mt-2">
                Reversed
              </Badge>
            )}
          </div>

          <dl className="divide-y">
            <Row label="Receipt no." value={payment.receipt_no} />
            <Row label="Date" value={formatDate(payment.paid_at)} />
            <Row label="Member" value={member ? `${member.name} (${member.member_code})` : "—"} />
            <Row
              label="Period"
              value={`${payment.months_covered} ${payment.months_covered === 1 ? "month" : "months"}`}
            />
            {payment.valid_until && <Row label="Valid until" value={formatDate(payment.valid_until)} />}
            <Row label="Method" value={methodLabel[payment.method] ?? payment.method} />
            <Row label="Received by" value={receivedBy} />
            {payment.note && <Row label="Note" value={payment.note} />}
            {payment.is_reversed && payment.reverse_reason && (
              <Row label="Reversal reason" value={payment.reverse_reason} />
            )}
          </dl>
        </Card>

        <div className="flex flex-wrap gap-2 print:hidden">
          <PrintButton />
          {member?.phone && (
            <a
              href={whatsappLink(member.phone, message)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: "secondary" })}
            >
              <MessageCircle className="size-4" /> Send on WhatsApp
            </a>
          )}
          <Link href="/fees/new" className={buttonClasses({ className: "ml-auto" })}>
            Receive another
          </Link>
        </div>

        {isOwner && !payment.is_reversed && <ReversePayment paymentId={payment.id} />}
      </div>
    </>
  );
}
