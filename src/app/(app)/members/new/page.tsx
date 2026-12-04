import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import NewMemberForm from "@/components/members/NewMemberForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { GYM_FEE, PT_FEE } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";

export default async function NewMemberPage() {
  const supabase = await createClient();

  const [gymRes, trainersRes] = await Promise.all([
    supabase.from("gyms").select("monthly_fee, pt_fee").maybeSingle(),
    supabase
      .from("staff")
      .select("id, name")
      .eq("role", "trainer")
      .eq("is_active", true)
      .order("name"),
  ]);

  return (
    <>
      <Link
        href="/members"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Members
      </Link>

      <PageHeader title="New Member" description="Enter the member details and save." />

      <div className="max-w-2xl">
        <NewMemberForm
          today={todayISO()}
          monthlyFee={gymRes.data?.monthly_fee ?? GYM_FEE}
          ptFee={gymRes.data?.pt_fee ?? PT_FEE}
          trainers={(trainersRes.data ?? []) as { id: string; name: string }[]}
        />
      </div>
    </>
  );
}
