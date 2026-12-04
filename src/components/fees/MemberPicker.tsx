"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { searchMembers } from "@/app/(app)/fees/actions";
import { StatusBadge } from "@/components/members/StatusBadge";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { getMemberStatus } from "@/lib/fee";
import type { PickerMember } from "@/types/db";

export default function MemberPicker() {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestId = useRef(0);
  const [results, setResults] = useState<PickerMember[]>([]);
  const [searched, setSearched] = useState(false);

  function onChange(value: string) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const id = ++requestId.current;
      const found = await searchMembers(value);
      if (id !== requestId.current) return; // a newer search is already running
      setResults(found);
      setSearched(value.trim().length >= 2);
    }, 250);
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          autoFocus
          type="search"
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by name, phone or member ID"
          className="pl-10"
          aria-label="Search member"
        />
      </div>

      {results.length > 0 && (
        <Card className="divide-y overflow-hidden p-0">
          {results.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => router.push(`/fees/new?member=${m.id}`)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-muted/60"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{m.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {m.member_code} · {m.phone ?? "no phone"}
                </p>
              </div>
              <StatusBadge status={getMemberStatus(m.paid_until)} />
            </button>
          ))}
        </Card>
      )}

      {searched && results.length === 0 && (
        <p className="text-sm text-muted-foreground">No members found.</p>
      )}
    </div>
  );
}
