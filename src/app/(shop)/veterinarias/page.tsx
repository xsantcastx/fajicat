import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/seo";
import { WholesaleForm } from "@/components/storefront/WholesaleForm";
import { Card } from "@/components/ui";
import { Reveal } from "@/components/motion";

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
    <section className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
      <JsonLd data={breadcrumbLd([{ name: "Veterinarias", path: "/veterinarias" }])} />
      <p className="animate-fade-up text-sm font-semibold uppercase tracking-wide text-brand-orange">Para veterinarias</p>
      <h1 className="mt-1 animate-fade-up text-2xl font-bold text-ink sm:text-4xl [animation-delay:60ms]">
        La alternativa al cono, para todos tus pacientes
      </h1>
      <p className="mt-3 animate-fade-up text-ink/70 [animation-delay:120ms] sm:text-lg">
        Fajas postquirúrgicas para gatos y perros que tus clientes agradecen. Compra para tu
        clínica con precios por volumen y recibe cada pedido con su cuenta de cobro.
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {POINTS.map((p, i) => (
          <li
            key={p.title}
            className="animate-fade-up rounded-2xl border border-ink/10 bg-white p-4"
            style={{ animationDelay: `${180 + i * 60}ms` }}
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
  );
}
