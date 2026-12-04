"use client";

import { useEffect } from "react";
import { Button, ButtonLink, Card } from "@/components/ui";

export default function AdminError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Card className="mx-auto max-w-md text-center">
      <h1 className="text-xl font-bold text-ink">Algo salió mal</h1>
      <p className="mt-2 text-sm text-ink/70">
        No pudimos cargar esta página. Revisa tu conexión e inténtalo de nuevo.
        Si sigue fallando, avísale a quien administra el sitio.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button size="lg" block onClick={() => unstable_retry()}>
          Reintentar
        </Button>
        <ButtonLink href="/admin" variant="secondary" size="lg" block>
          Ir al inicio
        </ButtonLink>
      </div>
    </Card>
  );
}
