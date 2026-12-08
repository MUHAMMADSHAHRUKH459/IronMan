import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import NewMemberForm from "@/components/members/NewMemberForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { GYM_FEE, PT_FEE } from "@/lib/constants";
import { photoUrl } from "@/lib/member-photo";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/utils";

export default async function EditMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const [memberRes, gymRes, trainersRes] = await Promise.all([
    supabase
      .from("members")
      .select("id, name, father_name, phone, join_date, has_pt, trainer_id, photo_url")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("gyms").select("monthly_fee, pt_fee").maybeSingle(),
    supabase.from("staff").select("id, name").eq("role", "trainer").eq("is_active", true).order("name"),
  ]);

  if (!memberRes.data) notFound();
  const { photo_url, ...member } = memberRes.data as typeof memberRes.data & { photo_url: string | null };
  const currentPhoto = await photoUrl(supabase, photo_url);

  return (
    <>
      <Link
        href={`/members/${id}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to profile
      </Link>
      <PageHeader title="Edit Member" description="Update details, plan or trainer." />
      <div className="max-w-2xl">
        <NewMemberForm
          today={todayISO()}
          monthlyFee={gymRes.data?.monthly_fee ?? GYM_FEE}
          ptFee={gymRes.data?.pt_fee ?? PT_FEE}
          trainers={(trainersRes.data ?? []) as { id: string; name: string }[]}
          initial={member}
          photoUrl={currentPhoto}
        />
      </div>
    </>
  );
}
