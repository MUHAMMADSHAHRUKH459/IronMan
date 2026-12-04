import CheckInPanel from "@/components/attendance/CheckInPanel";
import RemoveCheckIn from "@/components/attendance/RemoveCheckIn";
import { StatusBadge } from "@/components/members/StatusBadge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { getMemberStatus } from "@/lib/fee";
import { createClient } from "@/lib/supabase/server";
import { formatTime } from "@/lib/utils";
import type { AttendanceToday } from "@/types/db";
import Link from "next/link";

export default async function AttendancePage() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;

  const [listRes, meRes] = await Promise.all([
    supabase.rpc("todays_attendance"),
    userId
      ? supabase.from("profiles").select("role").eq("id", userId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const rows = (listRes.data ?? []) as AttendanceToday[];
  const role = (meRes.data as { role: string } | null)?.role;
  const canCheckIn = role === "owner" || role === "reception";
  const isOwner = role === "owner";

  return (
    <>
      <PageHeader
        title="Attendance"
        description={`${rows.length} checked in today`}
      />

      {canCheckIn ? (
        <CheckInPanel />
      ) : (
        <Card className="text-sm text-muted-foreground">Your role can view attendance but not check members in.</Card>
      )}

      <h2 className="mb-3 mt-8 font-semibold">Today&apos;s check-ins</h2>
      {listRes.error ? (
        <Card className="text-sm text-danger">Could not load attendance: {listRes.error.message}</Card>
      ) : rows.length === 0 ? (
        <Card className="py-10 text-center text-sm text-muted-foreground">No check-ins yet today.</Card>
      ) : (
        <Card className="divide-y overflow-hidden p-0">
          {rows.map((r) => (
            <div key={r.out_attendance_id} className="flex items-center gap-3 px-4 py-3">
              <span className="w-20 shrink-0 text-sm font-medium tabular-nums text-muted-foreground">
                {formatTime(r.out_checked_in_at)}
              </span>
              <Link href={`/members/${r.out_member_id}`} className="min-w-0 flex-1">
                <p className="truncate font-medium">{r.out_member_name}</p>
                <p className="truncate text-xs text-muted-foreground">{r.out_member_code}</p>
              </Link>
              <StatusBadge status={getMemberStatus(r.out_paid_until)} />
              {isOwner && <RemoveCheckIn attendanceId={r.out_attendance_id} name={r.out_member_name} />}
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
