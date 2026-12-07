import SettingsForm from "@/components/settings/SettingsForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { GYM_FEE, GYM_NAME, PT_FEE } from "@/lib/constants";
import { getMyRole } from "@/lib/role";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  if ((await getMyRole()) !== "owner") {
    return (
      <>
        <PageHeader title="Settings" />
        <Card className="text-sm text-muted-foreground">Only the owner can change settings.</Card>
      </>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase.from("gyms").select("name, monthly_fee, pt_fee").maybeSingle();
  const g = data as { name: string; monthly_fee: number; pt_fee: number } | null;

  return (
    <>
      <PageHeader title="Settings" description="Gym name and fees." />
      <div className="max-w-2xl">
        <SettingsForm name={g?.name ?? GYM_NAME} monthlyFee={g?.monthly_fee ?? GYM_FEE} ptFee={g?.pt_fee ?? PT_FEE} />
      </div>
    </>
  );
}
