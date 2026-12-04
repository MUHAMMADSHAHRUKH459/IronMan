import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import MemberPicker from "@/components/fees/MemberPicker";
import ReceiveFeeForm from "@/components/fees/ReceiveFeeForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { GYM_FEE, PT_FEE } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ReceiveFeePage({
  searchParams,
}: {
  searchParams: Promise<{ member?: string }>;
}) {
  const { member: memberId } = await searchParams;
  const supabase = await createClient();

  let content;
  if (memberId) {
    if (!UUID.test(memberId)) notFound();

    const [memberRes, gymRes] = await Promise.all([
      supabase
        .from("members")
        .select("id, name, member_code, paid_until, has_pt")
        .eq("id", memberId)
        .maybeSingle(),
      supabase.from("gyms").select("monthly_fee, pt_fee").maybeSingle(),
    ]);
    if (!memberRes.data) notFound();

    const member = memberRes.data as {
      id: string;
      name: string;
      member_code: string;
      paid_until: string;
      has_pt: boolean;
    };
    const monthly =
      (gymRes.data?.monthly_fee ?? GYM_FEE) + (member.has_pt ? (gymRes.data?.pt_fee ?? PT_FEE) : 0);

    content = <ReceiveFeeForm member={member} monthlyFee={monthly} today={todayISO()} />;
  } else {
    content = <MemberPicker />;
  }

  return (
    <>
      <Link
        href="/fees"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Fees
      </Link>
      <PageHeader
        title="Receive Fee"
        description={memberId ? "Confirm the amount and save." : "Find the member who is paying."}
      />
      <div className="max-w-2xl">{content}</div>
    </>
  );
}
