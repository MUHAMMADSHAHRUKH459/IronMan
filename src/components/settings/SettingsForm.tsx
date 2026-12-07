"use client";

import { useActionState } from "react";
import { saveSettings, type SettingsState } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

const initialState: SettingsState = { error: null };

export default function SettingsForm({ name, monthlyFee, ptFee }: { name: string; monthlyFee: number; ptFee: number }) {
  const [state, formAction, pending] = useActionState(saveSettings, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <Card className="space-y-4">
        <Input label="Gym name" name="name" required defaultValue={name} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Monthly fee (Rs)" name="monthly_fee" type="number" inputMode="numeric" min={1} required defaultValue={monthlyFee} />
          <Input label="Personal training fee (Rs / month)" name="pt_fee" type="number" inputMode="numeric" min={0} required defaultValue={ptFee} />
        </div>
        <p className="text-sm text-muted-foreground">
          New fees apply to future payments only. Existing receipts and members are not changed.
        </p>
      </Card>
      {state.error && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{state.error}</p>}
      {state.savedAt && !state.error && <p className="rounded-xl bg-success-soft px-4 py-3 text-sm text-success">Settings saved.</p>}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving..." : "Save settings"}
      </Button>
    </form>
  );
}
