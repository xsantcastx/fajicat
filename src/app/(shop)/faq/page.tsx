import { SIZE_GUIDE } from "@/lib/size-guide";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, faqLd } from "@/lib/seo";
import { PageIntro } from "@/components/storefront/PageIntro";
import { HelpCta } from "@/components/storefront/HelpCta";

export const metadata: Metadata = {
  title: "Preguntas frecuentes sobre la faja postquirúrgica | Fajicat",
  description:
    "Tallas, lavado, envíos a toda Colombia, pagos y cambios: resolvemos las dudas sobre la faja postquirúrgica Fajicat para gatos y perros.",
  alternates: { canonical: "/faq" },
};

const FAQS = [
  {
    q: "¿Para qué sirve una faja postquirúrgica?",
    a: "Protege la herida después de una cirugía y evita que tu mascota lama o muerda los puntos, sin el incómodo cono isabelino.",
  },
  {
    q: "¿Cómo elijo la talla correcta?",
    a: `Va por el peso de tu gato: ${SIZE_GUIDE.map((r) => `${r.talla} ${r.peso.toLowerCase()} (${r.edad.toLowerCase()})`).join(", ")}. Si tiene mucho pelo o está en el límite, elige la más grande o escríbenos por WhatsApp.`,
  },
  {
    q: "¿Hacen envíos a toda Colombia?",
    a: "Sí, despachamos desde Medellín a todo el país. El tiempo de entrega suele ser de 2 a 6 días hábiles según la ciudad.",
  },
  {
    q: "¿Cómo puedo pagar?",
    a: "Puedes pedir por WhatsApp (transferencia a Bancolombia) o pagar en línea con MercadoPago (tarjeta, PSE o efectivo).",
  },
  {
    q: "¿Cómo lavo la faja?",
    a: "Lávala a mano o en ciclo suave con agua fría y déjala secar a la sombra. La tela es suave y transpirable.",
  },
  {
    q: "¿Puedo cambiar la talla?",
    a: "Sí, dentro de los 5 días hábiles siguientes a la entrega, con el producto sin uso y en su empaque original. Revisa nuestra política de Envíos y devoluciones.",
  },
  {
    q: "¿Tienen fajas para gatos y perros?",
    a: "Sí. Manejamos tallas XS a XL para gatos y perros de diferentes tamaños.",
  },
];

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqLd(FAQS)} />
      <JsonLd data={breadcrumbLd([{ name: "Preguntas frecuentes", path: "/faq" }])} />
      <PageIntro
        eyebrow="Ayuda"
        title="Preguntas frecuentes"
        description="Lo que más nos preguntan antes de elegir la faja. Si tu duda no está aquí, escríbenos."
      />
      <section className="mx-auto max-w-2xl px-5 pb-16 sm:px-6 sm:pb-24">
      <div className="space-y-3">
        {FAQS.map((f) => (
          <details
            key={f.q}
            className="group rounded-2xl border border-ink/10 bg-white px-4 py-1 transition hover:border-ink/20 open:border-brand-orange/40 open:shadow-card sm:px-5"
          >
            <summary className="-mx-2 my-0.5 flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-2 py-3 font-semibold text-ink transition hover:text-brand-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40 active:bg-ink/5 [&::-webkit-details-marker]:hidden">
              <span>{f.q}</span>
              <span
                aria-hidden
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-orange/10 text-xl leading-none text-brand-orange transition group-open:rotate-45 group-open:bg-brand-orange group-open:text-white"
              >
                +
              </span>
            </summary>
            <p className="animate-fade-in pb-4 text-ink/70">{f.a}</p>
          </details>
        ))}
      </div>
      <HelpCta />
      </section>
    </>
  );
}
