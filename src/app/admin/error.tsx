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
    <Card className="mx-auto mt-6 max-w-md animate-fade-up text-center" role="alert">
      <div
        aria-hidden="true"
        className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-red-600"
      >
        !
      </div>
      <h1 className="mt-4 text-xl font-bold text-ink">Algo salió mal</h1>
      <p className="mt-2 text-sm text-ink/70">
        No pudimos cargar esta página. Revisa tu conexión e inténtalo de nuevo.
        Si sigue fallando, avísale a quien administra el sitio.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button size="lg" block autoFocus onClick={() => unstable_retry()}>
          Reintentar
        </Button>
        <ButtonLink href="/admin" variant="secondary" size="lg" block>
          Ir al inicio
        </ButtonLink>
      </div>
      {error.digest && (
        <p className="mt-4 text-sm text-ink/55">Código: {error.digest}</p>
      )}
    </Card>
  );
}
