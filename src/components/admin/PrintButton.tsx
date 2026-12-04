"use client";

import { Button } from "@/components/ui";

export function PrintButton() {
  return (
    <Button
      variant="secondary"
      block
      onClick={() => window.print()}
      className="print:hidden"
    >
      Imprimir
    </Button>
  );
}
