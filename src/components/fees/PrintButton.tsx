"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function PrintButton() {
  return (
    <Button variant="secondary" onClick={() => window.print()}>
      <Printer className="size-4" /> Print
    </Button>
  );
}
