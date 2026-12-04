import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getProducts } from "@/lib/catalog";
import { formatCOP } from "@/lib/format";
import { SHIPPING_FEE } from "@/lib/shipping";
import { ProductCard } from "@/components/storefront/ProductCard";
import { GALLERY_TEASER } from "@/lib/gallery";
import { ButtonAnchor, ButtonLink } from "@/components/ui";
import {
  ArrowRightIcon,
  BowlIcon,
  BoxIcon,
  BreatheIcon,
  CartIcon,
  CatIcon,
  CheckIcon,
  CloseIcon,
  ConeIcon,
  DogIcon,
  FajaIcon,
  HeartStitchIcon,
  IconBadge,
  LockIcon,
  MoveIcon,
  PawSolid,
  RulerIcon,
  ShieldStitchIcon,
  SleepIcon,
  StitchLine,
  TruckIcon,
  VetIcon,
  WashIcon,
  WhatsAppIcon,
} from "@/components/brand/icons";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

const TRUST = [
  { Icon: TruckIcon, title: "Envío a toda Colombia", text: "Despacho desde Medellín" },
  { Icon: LockIcon, title: "Pago seguro", text: "MercadoPago o WhatsApp" },
  { Icon: RulerIcon, title: "Tallas XS a XL", text: "Gatos y perros" },
  { Icon: HeartStitchIcon, title: "Hecha en Colombia", text: "Con cariño, talla a talla" },
];

const BENEFITS = [
  {
    Icon: ShieldStitchIcon,
    tone: "orange" as const,
    title: "Protege la herida",
    text: "Cubre puntos y heridas del torso para que no los lama ni los muerda.",
  },
  {
    Icon: BowlIcon,
    tone: "green" as const,
    title: "Come y bebe normal",
    text: "Nada le estorba en la cara: llega a su plato y a su agua sin ayuda.",
  },
  {
    Icon: SleepIcon,
    tone: "blue" as const,
    title: "Duerme cómodo",
    text: "Se acomoda en su cama y en su postura favorita, sin un cono que lo incomode.",
  },
  {
    Icon: MoveIcon,
    tone: "orange" as const,
    title: "Se mueve con libertad",
    text: "Camina, ve a su alrededor y pasa por puertas sin chocar con todo.",
  },
  {
    Icon: BreatheIcon,
    tone: "green" as const,
    title: "Tela suave y transpirable",
    text: "Fresca sobre la piel, pensada para usarse durante toda la recuperación.",
  },
  {
    Icon: WashIcon,
    tone: "blue" as const,
    title: "Fácil de lavar",
    text: "A mano o en ciclo suave con agua fría, y lista para usar de nuevo.",
  },
];

const COMPARISON: [string, boolean, boolean][] = [
  ["Protege la herida", true, true],
  ["Puede comer y beber solo", true, false],
  ["Duerme en su postura habitual", true, false],
  ["Ve a su alrededor y no choca", true, false],
  ["Menos estrés en casa", true, false],
  ["Lavable y reutilizable", true, false],
];

const USES = [
  { title: "Esterilización y castración", text: "La cirugía más común en gatas, gatos, perras y perros." },
  { title: "Cirugías abdominales", text: "Mantiene cubierta la zona mientras cicatriza." },
  { title: "Puntos o heridas en el torso", text: "Una barrera suave entre la herida y su lengua." },
];

const STEPS = [
  { Icon: RulerIcon, title: "Mide a tu mascota", text: "Largo de espalda y contorno de pecho. Nuestra guía te dice la talla." },
  { Icon: CartIcon, title: "Haz tu pedido", text: "Paga en línea con MercadoPago o coordínalo por WhatsApp." },
  { Icon: BoxIcon, title: "Recíbela en casa", text: "Despachamos a toda Colombia y llega en 2 a 6 días hábiles." },
];

const FAQ_TEASER = [
  {
    q: "¿Reemplaza el cono isabelino?",
    a: "Para heridas en el torso y el abdomen, como la esterilización, la faja las protege sin cubrirle la cabeza. Sigue siempre la indicación de tu veterinario.",
  },
  {
    q: "¿Cómo sé qué talla pedir?",
    a: "Mide el largo de la espalda y el contorno del pecho y compáralos con la guía de tallas. Si dudas entre dos, escríbenos y te ayudamos.",
  },
  {
    q: "¿Puedo cambiar la talla?",
    a: "Sí, dentro de los 5 días hábiles siguientes a la entrega, sin uso y en su empaque.",
  },
];

export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const products = await getProducts();
  const featured = products[0];
  const sizeRow = (featured?.variants ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((v) => ({ size: v.size, price: v.price ?? featured.base_price }));
  const prices = products.flatMap((p) =>
    (p.variants ?? []).map((v) => v.price ?? p.base_price),
  );
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const fromPrice = minPrice > 0 ? formatCOP(minPrice) : "$20.000";

  const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    "¡Hola Fajicat! Quiero información sobre las fajas postquirúrgicas.",
  )}`;

  return (
    <main className="flex flex-col overflow-hidden">
      {/* ============================ HERO ============================ */}
      <section className="relative">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[38rem] bg-[radial-gradient(60%_60%_at_80%_20%,rgb(238_127_26/0.14),transparent_70%),radial-gradient(50%_50%_at_10%_60%,rgb(141_191_60/0.12),transparent_70%)]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-8 sm:px-6 sm:pt-14 md:grid-cols-[1.05fr_1fr] md:gap-14 md:pb-20">
          <div className="text-center md:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-ink/70 shadow-card sm:text-sm">
              <ShieldStitchIcon className="h-4 w-4 text-brand-green-dark" />
              Para gatos y perros recién operados
            </span>

            <h1 className="mt-6 text-[2.5rem] font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl">
              Que sane tranquilo,
              <span className="relative mt-1 block font-script text-[0.9em] font-normal text-brand-orange">
                sin el cono.
                <StitchLine className="absolute -bottom-2 left-1/2 h-3 w-48 -translate-x-1/2 text-brand-green md:left-0 md:translate-x-0" />
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-lg text-base leading-relaxed text-ink/70 sm:text-lg md:mx-0">
              Fajicat es una faja postquirúrgica suave que protege la herida
              después de la cirugía, para que tu mascota pueda comer, dormir y
              moverse como siempre mientras se recupera.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
              <ButtonLink href="/productos" size="lg" className="group shadow-lg shadow-brand-orange/25">
                Elegir mi faja
                <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </ButtonLink>
              <ButtonAnchor href={waLink} target="_blank" rel="noopener noreferrer" variant="secondary" size="lg">
                <WhatsAppIcon className="h-5 w-5 text-[#1faa53]" />
                Asesoría por WhatsApp
              </ButtonAnchor>
            </div>

            <ul className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-ink/60 md:justify-start">
              {["Desde " + fromPrice, "Tallas XS a XL", "Envío nacional"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <CheckIcon className="h-4 w-4 text-brand-green-dark" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-[26rem]">
            <div aria-hidden className="absolute -right-3 -top-3 h-full w-full rounded-[2.75rem] border-2 border-dashed border-brand-orange/40" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.75rem] bg-white shadow-float">
              <Image
                src="/hero.jpg"
                alt="Fundadora de Fajicat con una perrita chihuahua en brazos"
                fill
                priority
                className="object-cover object-[60%_center]"
                sizes="(max-width: 768px) 90vw, 420px"
              />
            </div>

            <div className="absolute -left-3 top-8 flex items-center gap-2.5 rounded-2xl bg-white/95 px-3.5 py-2.5 shadow-float backdrop-blur sm:-left-8">
              <IconBadge tone="green" className="h-9 w-9 rounded-xl">
                <BowlIcon className="h-5 w-5" />
              </IconBadge>
              <div className="text-left leading-tight">
                <p className="text-sm font-semibold text-ink">Come y duerme</p>
                <p className="text-xs text-ink/55">como siempre</p>
              </div>
            </div>

            <div className="absolute -right-2 bottom-8 rounded-2xl bg-ink px-4 py-3 text-white shadow-float sm:-right-6">
              <p className="text-xs text-white/60">Desde</p>
              <p className="text-2xl font-bold leading-none">{fromPrice}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================= TRUST BAND ========================= */}
      <section className="border-y border-ink/8 bg-white">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-6 px-5 py-8 sm:px-6 md:grid-cols-4 md:py-10">
          {TRUST.map(({ Icon, title, text }) => (
            <li key={title} className="flex flex-col items-center gap-2 text-center md:flex-row md:text-left">
              <Icon className="h-8 w-8 shrink-0 text-brand-orange" />
              <div>
                <p className="text-sm font-semibold text-ink sm:text-base">{title}</p>
                <p className="text-xs text-ink/55 sm:text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ======================= THE PROBLEM / STORY ======================= */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow>Qué es Fajicat</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Después de una cirugía, tu mascota necesita protección,{" "}
            <span className="text-brand-orange">no un castigo.</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-ink/70 sm:text-lg">
            Tras una esterilización o una cirugía, el instinto de tu gato o
            perro es lamer y morder la herida. El cono isabelino lo evita, pero
            le cubre la cabeza: choca con los muebles, le cuesta comer y no
            logra descansar. Por eso creamos Fajicat en Medellín: una faja que
            cubre solo lo que hay que cubrir.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
          {[
            { Icon: FajaIcon, t: "Una segunda piel", d: "Se ajusta al torso y deja libres cabeza, patas y cola." },
            { Icon: CatIcon, t: "Para gatos", d: "Tallas pequeñas pensadas para su cuerpo flexible." },
            { Icon: DogIcon, t: "Y para perros", d: "De razas pequeñas a grandes, de XS a XL." },
          ].map(({ Icon, t, d }) => (
            <div key={t} className="flex gap-4 rounded-3xl bg-white p-5 shadow-card sm:block sm:p-6">
              <Icon className="h-9 w-9 shrink-0 text-brand-orange" />
              <div>
                <h3 className="text-lg font-bold text-ink sm:mt-4">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/65 sm:mt-1.5">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================= FAJA VS CONO ========================= */}
      <section className="bg-ink py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-6 md:grid-cols-[1fr_1.1fr] md:gap-14">
          <div>
            <Eyebrow tone="light">Por qué es mejor</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
              La faja frente al cono isabelino
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/70">
              Los dos protegen la herida. La diferencia está en todo lo demás:
              cómo come, cómo duerme y cómo se siente tu mascota durante los
              días de recuperación.
            </p>
            <ButtonLink href="/productos" variant="inverse" size="lg" className="mt-8 w-full sm:w-auto">
              Ver tallas y precios
              <ArrowRightIcon className="h-5 w-5" />
            </ButtonLink>
          </div>

          <div className="overflow-hidden rounded-3xl bg-white/5 ring-1 ring-white/10">
            <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 border-b border-white/10 px-4 py-4 text-xs font-semibold uppercase tracking-wider text-white/60 sm:gap-x-6 sm:px-6">
              <span>Durante la recuperación</span>
              <span className="flex w-16 flex-col items-center gap-1 text-brand-orange sm:w-20">
                <FajaIcon className="h-6 w-6" />
                Fajicat
              </span>
              <span className="flex w-16 flex-col items-center gap-1 sm:w-20">
                <ConeIcon className="h-6 w-6" />
                Cono
              </span>
            </div>
            <ul>
              {COMPARISON.map(([label, faja, cono]) => (
                <li key={label} className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 border-b border-white/5 px-4 py-3.5 text-sm last:border-0 sm:gap-x-6 sm:px-6 sm:text-base">
                  <span className="text-white/90">{label}</span>
                  <Mark ok={faja} highlight />
                  <Mark ok={cono} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ============================ BENEFITS ============================ */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
        <div className="grid items-end gap-6 md:grid-cols-2">
          <div>
            <Eyebrow>La faja</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-ink sm:text-4xl">
              Pensada para cada momento de su recuperación
            </h2>
          </div>
          <p className="text-base leading-relaxed text-ink/65 md:pb-1">
            Cada detalle responde a una pregunta que nos hacen los dueños
            después de la cirugía: ¿podrá comer?, ¿podrá dormir?, ¿estará
            incómodo?
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {BENEFITS.map(({ Icon, tone, title, text }) => (
            <div key={title} className="flex gap-4 rounded-3xl border border-ink/8 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-float sm:block sm:p-6">
              <IconBadge tone={tone}>
                <Icon className="h-6 w-6" />
              </IconBadge>
              <div>
                <h3 className="text-lg font-bold text-ink sm:mt-5">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/65 sm:mt-1.5">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================ PRODUCT ============================ */}
      <section className="bg-gradient-to-b from-white to-cream py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
            <div>
              <Eyebrow>Nuestros diseños</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold leading-tight text-ink sm:text-4xl">
                Elige su faja, elige su estilo
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink/70">
                Todas comparten la misma tela suave y el mismo ajuste. Cambia
                el estampado; la protección es la misma.
              </p>
              {sizeRow.length > 0 && (
                <dl className="mt-6 grid grid-cols-5 gap-1.5 sm:gap-2">
                  {sizeRow.map((v) => (
                    <div key={v.size} className="rounded-2xl bg-white px-0.5 py-3 text-center shadow-card">
                      <dt className="text-xs font-semibold text-ink/50">{v.size}</dt>
                      <dd className="mt-0.5 text-[0.8rem] font-bold text-ink sm:text-sm">
                        {formatCOP(v.price).replace(/\s/g, "")}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="mt-8 hidden lg:block">
                <ButtonLink href="/productos" size="lg">
                  Ver todo el catálogo
                  <ArrowRightIcon className="h-5 w-5" />
                </ButtonLink>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              {products.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <div className="lg:hidden">
              <ButtonLink href="/productos" size="lg" block>
                Ver todo el catálogo
                <ArrowRightIcon className="h-5 w-5" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* ============================ WHEN TO USE ============================ */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:gap-14">
          <div>
            <Eyebrow>Cuándo usarla</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-ink sm:text-4xl">
              Para los días en que más te necesita
            </h2>
            <div className="mt-6 flex gap-4 rounded-3xl bg-brand-blue/12 p-5">
              <IconBadge tone="blue" className="bg-white">
                <VetIcon className="h-6 w-6" />
              </IconBadge>
              <p className="text-sm leading-relaxed text-ink/75">
                <strong className="text-ink">Tu veterinario manda.</strong>{" "}
                La faja acompaña su tratamiento; pregúntale cuánto tiempo debe
                usarla y cuándo revisar la herida.
              </p>
            </div>
          </div>
          <ol className="space-y-3">
            {USES.map((u, i) => (
              <li key={u.title} className="flex items-start gap-4 rounded-3xl bg-white p-5 shadow-card sm:p-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-orange text-base font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-bold text-ink sm:text-lg">{u.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/65">{u.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============================ GALLERY TEASER ============================ */}
      <section className="bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Pacientes Fajicat</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold leading-tight text-ink sm:text-4xl">
                Ellos ya se recuperaron sin el cono
              </h2>
              <p className="mt-3 max-w-xl text-ink/65">
                Fotos reales que nos envía nuestra comunidad desde toda Colombia.
              </p>
            </div>
            <div className="hidden shrink-0 sm:block">
              <ButtonLink href="/galeria" variant="secondary">
                Ver la galería
                <ArrowRightIcon className="h-5 w-5" />
              </ButtonLink>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-3 sm:gap-4">
            {GALLERY_TEASER.map((g, i) => (
              <Link
                key={g.id}
                href="/galeria"
                className={`group relative aspect-square overflow-hidden rounded-2xl bg-ink/5 shadow-card ${
                  i >= 4 ? "hidden sm:block" : ""
                }`}
              >
                <Image
                  src={g.src}
                  alt={g.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.04]"
                />
              </Link>
            ))}
          </div>
          <div className="mt-6 sm:hidden">
            <ButtonLink href="/galeria" variant="secondary" block>
              Ver la galería
              <ArrowRightIcon className="h-5 w-5" />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ============================ HOW TO BUY ============================ */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>Cómo comprar</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">Tu faja en tres pasos</h2>
          </div>
          <ol className="relative mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
            <StitchLine className="absolute left-[16%] right-[16%] top-7 hidden h-3 text-brand-orange/40 md:block" />
            {STEPS.map(({ Icon, title, text }, i) => (
              <li key={title} className="relative flex flex-col items-center text-center">
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-cream text-brand-orange ring-8 ring-white">
                  <Icon className="h-7 w-7" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-ink/65">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-center text-sm text-ink/55">
            Envío a toda Colombia: {formatCOP(SHIPPING_FEE)} · Cambio de talla dentro de 5 días hábiles
          </p>
        </div>
      </section>

      {/* ============================ FAQ ============================ */}
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-6 sm:py-24">
        <div className="text-center">
          <Eyebrow>Preguntas frecuentes</Eyebrow>
          <h2 className="mt-3 text-3xl font-bold text-ink sm:text-4xl">Lo que más nos preguntan</h2>
        </div>
        <div className="mt-10 space-y-3">
          {FAQ_TEASER.map((f) => (
            <details key={f.q} className="group rounded-2xl bg-white px-5 shadow-card">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-ink">
                {f.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-brand-orange transition group-open:rotate-45">
                  <CloseIcon className="h-4 w-4 rotate-45" />
                </span>
              </summary>
              <p className="pb-5 leading-relaxed text-ink/70">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link href="/faq" className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-brand-orange hover:underline">
            Ver todas las preguntas
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ============================ CTA ============================ */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] bg-brand-orange px-6 py-14 text-center text-white sm:px-16 sm:py-20">
          <div aria-hidden className="pointer-events-none absolute inset-3 rounded-[2rem] border-2 border-dashed border-white/30" />
          <PawSolid className="pointer-events-none absolute -left-4 -top-4 h-28 w-28 -rotate-12 text-white/10" />
          <PawSolid className="pointer-events-none absolute -bottom-6 -right-2 h-36 w-36 rotate-12 text-white/10" />
          <div className="relative">
            <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
              Una recuperación más tranquila
              <span className="block font-script font-normal">para los dos</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-white/90">
              Encuentra la talla de tu gato o perro y recíbela en casa.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/productos" variant="inverse" size="lg">
                Comprar ahora
                <ArrowRightIcon className="h-5 w-5" />
              </ButtonLink>
              <ButtonAnchor
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
                className="bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/25"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Escríbenos
              </ButtonAnchor>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Eyebrow({ children, tone = "dark" }: { children: React.ReactNode; tone?: "dark" | "light" }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] ${
        tone === "light" ? "text-brand-orange" : "text-brand-orange-dark"
      }`}
    >
      <PawSolid className="h-4 w-4" />
      {children}
    </span>
  );
}

function Mark({ ok, highlight = false }: { ok: boolean; highlight?: boolean }) {
  return (
    <span className="flex w-16 justify-center sm:w-20">
      {ok ? (
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full ${
            highlight ? "bg-brand-orange text-white" : "bg-white/15 text-white"
          }`}
        >
          <CheckIcon className="h-4 w-4" />
          <span className="sr-only">Sí</span>
        </span>
      ) : (
        <span className="flex h-7 w-7 items-center justify-center rounded-full text-white/35">
          <CloseIcon className="h-4 w-4" />
          <span className="sr-only">No</span>
        </span>
      )}
    </span>
  );
}
