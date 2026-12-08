import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import MemberAvatar from "@/components/members/MemberAvatar";
import DeleteMember from "@/components/members/DeleteMember";
import { StatusBadge } from "@/components/members/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { GYM_FEE, PT_FEE } from "@/lib/constants";
import { getMemberStatus } from "@/lib/fee";
import { photoUrl } from "@/lib/member-photo";
import { getMyRole } from "@/lib/role";
import { createClient } from "@/lib/supabase/server";
import {
  daysBetween,
  formatDate,
  formatDateTime,
  formatPKR,
  getToday,
  parseDate,
  whatsappLink,
} from "@/lib/utils";
import type { AttendanceRow, MemberRow, PaymentRow } from "@/types/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium">{children}</dd>
    </div>
  );
}

const methodLabel: Record<PaymentRow["method"], string> = {
  cash: "Cash",
  jazzcash: "JazzCash",
  easypaisa: "Easypaisa",
  bank: "Bank",
};

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();

  const { data: memberData } = await supabase
    .from("members")
    .select("id, member_code, name, father_name, phone, join_date, paid_until, has_pt, trainer_id, is_archived, photo_url")
    .eq("id", id)
    .maybeSingle();

  if (!memberData) notFound();
  const member = memberData as MemberRow & { is_archived: boolean; photo_url: string | null };
  const isOwner = (await getMyRole()) === "owner";
  const avatarUrl = await photoUrl(supabase, member.photo_url);

  const [trainerRes, gymRes, paymentsRes, attendanceRes] = await Promise.all([
    member.trainer_id
      ? supabase.from("staff").select("name").eq("id", member.trainer_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from("gyms").select("monthly_fee, pt_fee").maybeSingle(),
    supabase
      .from("payments")
      .select("id, amount, method, months_covered, paid_at, receipt_no, is_reversed")
      .eq("member_id", id)
      .order("paid_at", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("attendance")
      .select("id, checked_in_at")
      .eq("member_id", id)
      .order("checked_in_at", { ascending: false })
      .limit(10),
  ]);

  const trainerName = (trainerRes.data as { name: string } | null)?.name;
  const monthly = gymRes.data?.monthly_fee ?? GYM_FEE;
  const ptFee = gymRes.data?.pt_fee ?? PT_FEE;
  const payments = (paymentsRes.data ?? []) as PaymentRow[];
  const attendance = (attendanceRes.data ?? []) as AttendanceRow[];

  const status = getMemberStatus(member.paid_until);
  const diff = daysBetween(getToday(), parseDate(member.paid_until));
  const feeNote =
    status === "expired"
      ? `Fee overdue by ${Math.abs(diff)} day${Math.abs(diff) === 1 ? "" : "s"}`
      : diff === 0
        ? "Fee is due today"
        : `Fee paid for ${diff} more day${diff === 1 ? "" : "s"}`;

  return (
    <>
      <Link
        href="/members"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Members
      </Link>

      {member.is_archived && (
        <p className="mb-4 rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning">
          This member was deleted. Their payment history is kept for the records.
        </p>
      )}

      <Card className="flex flex-wrap items-center gap-4">
        <MemberAvatar name={member.name} url={avatarUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">{member.name}</h1>
            <StatusBadge status={status} />
            {member.has_pt && <Badge tone="primary">PT</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">
            {member.member_code} · {feeNote}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/fees/new?member=${member.id}`} className={buttonClasses()}>
            Receive fee
          </Link>
          <Link href={`/members/${member.id}/edit`} className={buttonClasses({ variant: "secondary" })}>
            Edit
          </Link>
          {isOwner && !member.is_archived && <DeleteMember id={member.id} name={member.name} />}
        </div>
        {member.phone && (
          <div className="flex gap-2">
            <a
              href={`tel:${member.phone}`}
              className={buttonClasses({ variant: "secondary" })}
            >
              <Phone className="size-4" /> Call
            </a>
            <a
              href={whatsappLink(member.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: "secondary" })}
            >
              <MessageCircle className="size-4" /> WhatsApp
            </a>
          </div>
        )}
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Details</h2>
          <dl className="mt-2 divide-y">
            <Detail label="Father name">{member.father_name || "—"}</Detail>
            <Detail label="Phone">{member.phone || "—"}</Detail>
            <Detail label="Join date">{formatDate(member.join_date)}</Detail>
            <Detail label="Plan">
              {member.has_pt ? "Gym + Personal Training" : "Gym"}
            </Detail>
            {member.has_pt && <Detail label="Trainer">{trainerName ?? "Not assigned"}</Detail>}
          </dl>
        </Card>

        <Card>
          <h2 className="font-semibold">Fee</h2>
          <dl className="mt-2 divide-y">
            <Detail label="Monthly fee">
              {formatPKR(monthly + (member.has_pt ? ptFee : 0))}
            </Detail>
            <Detail label="Paid until">{formatDate(member.paid_until)}</Detail>
            <Detail label="Status">{feeNote}</Detail>
          </dl>
        </Card>

        <Card>
          <h2 className="font-semibold">Payment history</h2>
          {payments.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No payments yet.</p>
          ) : (
            <ul className="mt-2 divide-y">
              {payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium">
                      {p.receipt_no}
                      {p.is_reversed && (
                        <Badge tone="danger" className="ml-2">
                          Reversed
                        </Badge>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(p.paid_at)} · {methodLabel[p.method]}
                      {p.months_covered > 1 ? ` · ${p.months_covered} months` : ""}
                    </p>
                  </div>
                  <span
                    className={
                      p.is_reversed
                        ? "text-sm font-semibold text-muted-foreground line-through"
                        : "text-sm font-semibold"
                    }
                  >
                    {formatPKR(p.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="font-semibold">Recent attendance</h2>
          {attendance.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No attendance yet.</p>
          ) : (
            <ul className="mt-2 divide-y">
              {attendance.map((a) => (
                <li key={a.id} className="py-3 text-sm">
                  {formatDateTime(a.checked_in_at)}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
