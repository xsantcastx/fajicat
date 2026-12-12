import type { Metadata } from "next";
import { PageIntro } from "@/components/storefront/PageIntro";

export const metadata: Metadata = {
  title: "Envíos y devoluciones a toda Colombia | Fajicat",
  description:
    "Envíos a toda Colombia desde Medellín en 2 a 6 días hábiles. Cambios de talla y devoluciones dentro de 5 días hábiles, producto sin usar y en su empaque.",
  alternates: { canonical: "/legal/envios-devoluciones" },
};

export default function EnviosPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 break-words px-5 py-8 text-ink/80 sm:py-12">
      <PageIntro size="md" eyebrow="Información" title="Envíos y devoluciones" />
      <p className="text-sm text-ink/50">Última actualización: mayo de 2026</p>

      <h2 className="pt-4 text-xl font-semibold text-ink">Envíos</h2>
      <p>
        Realizamos envíos a toda Colombia desde Medellín. El costo de envío se
        muestra al finalizar la compra. Los tiempos de entrega suelen ser de 2 a
        6 días hábiles según la ciudad. Te compartimos el número de guía cuando
        tu pedido sale.
      </p>

      <h2 className="pt-4 text-xl font-semibold text-ink">Cambios de talla</h2>
      <p>
        Si la talla no es la adecuada, escríbenos dentro de los 5 días hábiles
        siguientes a la entrega para coordinar un cambio. El producto debe estar
        sin uso, limpio y en su empaque original.
      </p>

      <h2 className="pt-4 text-xl font-semibold text-ink">Derecho de retracto</h2>
      <p>
        Conforme al Estatuto del Consumidor (Ley 1480 de 2011), cuentas con 5
        días hábiles para ejercer el derecho de retracto. Por tratarse de un
        producto de contacto directo con la piel/heridas, por salubridad solo se
        aceptan devoluciones de productos sin usar y en su empaque original.
      </p>

      <h2 className="pt-4 text-xl font-semibold text-ink">Cómo solicitarlo</h2>
      <p>
        Escríbenos por WhatsApp al 314 560 2688 o a mariana.rtp@gmail.com con tu
        número de pedido y te guiamos en el proceso.
      </p>

      <p className="pt-6 text-sm text-ink/50">
        Documento de referencia; ajusta tiempos, costos y condiciones a tu
        operación antes de publicarlo definitivamente.
      </p>
    </article>
  );
}
