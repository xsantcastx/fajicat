import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/seo";
import { WholesaleForm } from "@/components/storefront/WholesaleForm";
import { Card } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { PageIntro } from "@/components/storefront/PageIntro";

export const metadata: Metadata = {
  title: "Fajas postquirúrgicas para veterinarias | Precios por volumen | Fajicat",
  description:
    "Clínicas veterinarias en Colombia: compra fajas postquirúrgicas para gatos y perros con precios por volumen, cuenta de cobro y envíos a toda Colombia. Hechas en Medellín.",
  alternates: { canonical: "/veterinarias" },
};

const POINTS = [
  {
    title: "Precios por volumen",
    body: "Precios especiales para clínicas que compran seguido. Cuéntanos cuántas usan y te enviamos tu tarifa.",
  },
  {
    title: "Todas las tallas, XS a XL",
    body: "Ten a mano la talla de cada paciente. Te ayudamos a armar el surtido según lo que más atienden.",
  },
  {
    title: "Cuenta de cobro en PDF",
    body: "Cada pedido llega con su cuenta de cobro para tu contabilidad. Pago por transferencia.",
  },
  {
    title: "Envíos a toda Colombia",
    body: "Hechas en Medellín y enviadas a cualquier ciudad del país.",
  },
];

export default function VeterinariasPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Veterinarias", path: "/veterinarias" }])} />
      <PageIntro
        eyebrow="Para veterinarias"
        title="La alternativa al cono para"
        accent="tus pacientes"
        description="Fajas postquirúrgicas para gatos y perros que tus clientes agradecen. Compra para tu clínica con precios por volumen y recibe cada pedido con su cuenta de cobro."
      />

      <section className="mx-auto max-w-3xl px-5 pb-16 sm:px-6 sm:pb-24">
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {POINTS.map((p, i) => (
          <li
            key={p.title}
            className="animate-fade-up rounded-2xl border border-ink/10 bg-white p-4"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <p className="font-bold text-ink">{p.title}</p>
            <p className="mt-1 text-sm text-ink/70">{p.body}</p>
          </li>
        ))}
      </ul>

      <Reveal>
      <Card className="mt-8 rounded-3xl">
        <h2 className="text-xl font-bold text-ink">Pide tus precios</h2>
        <p className="mt-1 mb-5 text-ink/70">
          Llena esto y se abre WhatsApp con tu mensaje listo. Te respondemos con la tarifa para tu
          clínica.
        </p>
        <WholesaleForm />
      </Card>
      </Reveal>
      </section>
    </>
  );
}
