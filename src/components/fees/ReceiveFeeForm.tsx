"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { receiveFee, type FormState } from "@/app/(app)/fees/actions";
import { StatusBadge } from "@/components/members/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { getMemberStatus, previewValidUntil } from "@/lib/fee";
import { formatDate, formatPKR } from "@/lib/utils";

interface ReceiveFeeFormProps {
  member: {
    id: string;
    name: string;
    member_code: string;
    paid_until: string;
    has_pt: boolean;
  };
  monthlyFee: number;
  today: string;
}

const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "jazzcash", label: "JazzCash" },
  { value: "easypaisa", label: "Easypaisa" },
  { value: "bank", label: "Bank" },
];

const MONTH_OPTIONS = [1, 2, 3, 6, 12];
const initialState: FormState = { error: null };

export default function ReceiveFeeForm({ member, monthlyFee, today }: ReceiveFeeFormProps) {
  const [state, formAction, pending] = useActionState(receiveFee, initialState);
  const [months, setMonths] = useState(1);
  const [amount, setAmount] = useState(String(monthlyFee));

  function onMonthsChange(value: number) {
    setMonths(value);
    setAmount(String(value * monthlyFee));
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="member_id" value={member.id} />

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-bold">{member.name}</p>
            <StatusBadge status={getMemberStatus(member.paid_until)} />
            {member.has_pt && <Badge tone="primary">PT</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">
            {member.member_code} · Paid until {formatDate(member.paid_until)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Monthly fee</p>
          <p className="font-semibold">{formatPKR(monthlyFee)}</p>
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Months"
            name="months"
            value={months}
            onChange={(e) => onMonthsChange(Number(e.target.value))}
          >
            {MONTH_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m} {m === 1 ? "month" : "months"}
              </option>
            ))}
          </Select>
          <Input
            label="Amount received (Rs)"
            name="amount"
            type="number"
            inputMode="numeric"
            min={1}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-medium">Payment method</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {METHODS.map((m, i) => (
              <label key={m.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="method"
                  value={m.value}
                  defaultChecked={i === 0}
                  className="peer sr-only"
                />
                <span className="flex h-11 items-center justify-center rounded-xl border border-input bg-card text-sm font-medium transition peer-checked:border-primary peer-checked:bg-primary-soft peer-checked:text-primary-soft-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                  {m.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <Input label="Note (optional)" name="note" placeholder="e.g. discount, advance" />

        <div className="flex items-center justify-between rounded-xl bg-primary-soft px-4 py-3 text-primary-soft-foreground">
          <span className="text-sm font-medium">Fee will be valid until</span>
          <span className="text-lg font-bold">
            {formatDate(previewValidUntil(member.paid_until, months, today))}
          </span>
        </div>
      </Card>

      {state.error && (
        <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{state.error}</p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/fees" className={buttonClasses({ variant: "secondary", size: "lg" })}>
          Cancel
        </Link>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving..." : `Receive ${formatPKR(Number(amount) || 0)}`}
        </Button>
      </div>
    </form>
  );
}
