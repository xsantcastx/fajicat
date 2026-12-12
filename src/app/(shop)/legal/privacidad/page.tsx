import type { Metadata } from "next";
import { PageIntro } from "@/components/storefront/PageIntro";

export const metadata: Metadata = {
  title: "Política de privacidad | Fajicat",
  description:
    "Cómo Fajicat recoge, usa y protege tus datos personales al comprar fajas postquirúrgicas para mascotas, conforme a la Ley 1581 de 2012 de Colombia.",
  alternates: { canonical: "/legal/privacidad" },
};

export default function PrivacidadPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 break-words px-5 py-8 text-ink/80 sm:py-12">
      <PageIntro size="md" eyebrow="Información" title="Política de privacidad" />
      <p className="text-sm text-ink/50">Última actualización: mayo de 2026</p>

      <p>
        En <b>Fajicat</b> protegemos tus datos personales conforme a la Ley 1581
        de 2012 (Habeas Data) y demás normas colombianas aplicables.
      </p>

      <h2 className="pt-4 text-xl font-semibold text-ink">Datos que recolectamos</h2>
      <p>
        Nombre, teléfono, correo y dirección de envío que nos proporcionas al
        hacer un pedido. Los pagos se procesan a través de MercadoPago; no
        almacenamos los datos de tu tarjeta.
      </p>

      <h2 className="pt-4 text-xl font-semibold text-ink">Uso de los datos</h2>
      <p>
        Usamos tus datos únicamente para procesar y entregar tus pedidos,
        contactarte sobre ellos y cumplir obligaciones legales.
      </p>

      <h2 className="pt-4 text-xl font-semibold text-ink">Con quién los compartimos</h2>
      <p>
        Solo con proveedores necesarios para tu pedido (pasarela de pago
        MercadoPago y empresas de envío). No vendemos tus datos.
      </p>

      <h2 className="pt-4 text-xl font-semibold text-ink">Tus derechos</h2>
      <p>
        Puedes conocer, actualizar, rectificar o solicitar la supresión de tus
        datos escribiéndonos a mariana.rtp@gmail.com o al 314 560 2688.
      </p>

      <p className="pt-6 text-sm text-ink/50">
        Documento de referencia; ajústalo a tu operación antes de publicarlo
        definitivamente.
      </p>
    </article>
  );
}
