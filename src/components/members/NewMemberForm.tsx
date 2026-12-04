"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createMember, type FormState } from "@/app/(app)/members/actions";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatPKR } from "@/lib/utils";

interface NewMemberFormProps {
  today: string;
  monthlyFee: number;
  ptFee: number;
  trainers: { id: string; name: string }[];
}

const initialState: FormState = { error: null };

export default function NewMemberForm({
  today,
  monthlyFee,
  ptFee,
  trainers,
}: NewMemberFormProps) {
  const [state, formAction, pending] = useActionState(createMember, initialState);
  const [hasPT, setHasPT] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      <Card className="space-y-4">
        <h2 className="font-semibold">Member details</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Name" name="name" required placeholder="Member's full name" />
          <Input label="Father's name" name="father_name" placeholder="Father's name" />
          <Input
            label="Phone number"
            name="phone"
            type="tel"
            inputMode="numeric"
            required
            placeholder="03001234567"
          />
          <Input
            label="Join date"
            name="join_date"
            type="date"
            required
            defaultValue={today}
          />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-semibold">Plan</h2>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-3">
          <input
            type="checkbox"
            name="has_pt"
            checked={hasPT}
            onChange={(e) => setHasPT(e.target.checked)}
            className="size-5 accent-primary"
          />
          <span className="text-sm">
            <span className="font-medium">Personal Training (PT)</span>
            <span className="block text-muted-foreground">
              Plus {formatPKR(ptFee)} per month in addition to the gym fee
            </span>
          </span>
        </label>

        {hasPT && (
          <Select label="Trainer" name="trainer_id" defaultValue="">
            <option value="">
              {trainers.length > 0
                ? "Select a trainer (you can add this later)"
                : "No trainer available (add one in Staff)"}
            </option>
            {trainers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        )}

        <div className="flex items-center justify-between rounded-xl bg-primary-soft px-4 py-3 text-primary-soft-foreground">
          <span className="text-sm font-medium">Monthly fee</span>
          <span className="text-lg font-bold">
            {formatPKR(monthlyFee + (hasPT ? ptFee : 0))}
          </span>
        </div>
      </Card>

      {state.error && (
        <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/members" className={buttonClasses({ variant: "secondary", size: "lg" })}>
          Cancel
        </Link>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving..." : "Save Member"}
        </Button>
      </div>
    </form>
  );
}