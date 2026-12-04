"use client";

import { useActionState } from "react";
import { reversePayment, type FormState } from "@/app/(app)/fees/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initialState: FormState = { error: null };

export default function ReversePayment({ paymentId }: { paymentId: string }) {
  const [state, formAction, pending] = useActionState(reversePayment, initialState);

  return (
    <details className="rounded-xl border p-3 print:hidden">
      <summary className="cursor-pointer text-sm font-medium text-danger">
        Reverse this payment
      </summary>
      <form action={formAction} className="mt-3 space-y-3">
        <input type="hidden" name="payment_id" value={paymentId} />
        <Input label="Reason" name="reason" required minLength={3} placeholder="Why is this being reversed?" />
        <p className="text-xs text-muted-foreground">
          The member&apos;s fee date will move back by the months covered by this payment.
        </p>
        {state.error && <p className="text-sm text-danger">{state.error}</p>}
        <Button type="submit" variant="danger" disabled={pending}>
          {pending ? "Reversing..." : "Reverse payment"}
        </Button>
      </form>
    </details>
  );
}
