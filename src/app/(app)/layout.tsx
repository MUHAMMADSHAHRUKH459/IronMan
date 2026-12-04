import AppShell from "@/components/layout/AppShell";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;

  let gymName = "Gym";
  let userName = "";
  let role = "";

  if (userId) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, role, gyms(name)")
      .eq("id", userId)
      .single();

    if (profile) {
      userName = profile.full_name;
      role = profile.role;
      gymName =
        (profile.gyms as unknown as { name: string } | null)?.name ?? gymName;
    }
  }

  return (
    <AppShell gymName={gymName} userName={userName} role={role}>
      {children}
    </AppShell>
  );
}