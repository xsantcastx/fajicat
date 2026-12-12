import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import {
  InstagramIcon,
  MailIcon,
  PinIcon,
  StitchLine,
  WhatsAppIcon,
} from "@/components/brand/icons";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688";

const SHOP = [
  ["/productos", "Productos"],
  ["/como-funciona", "Cómo funciona"],
  ["/galeria", "Galería"],
  ["/nosotros", "Nosotros"],
  ["/veterinarias", "Para veterinarias"],
  ["/faq", "Preguntas frecuentes"],
  ["/contacto", "Contacto"],
] as const;

const LEGAL = [
  ["/legal/envios-devoluciones", "Envíos y devoluciones"],
  ["/legal/terminos", "Términos"],
  ["/legal/privacidad", "Privacidad"],
] as const;

export function SiteFooter() {
  return (
    <footer className="relative mt-auto bg-white pb-24 pt-12 text-sm text-ink/60 sm:pb-10">
      <StitchLine className="absolute inset-x-0 top-0 h-3 w-full text-brand-orange/40" />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-5 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="col-span-2 md:col-span-1">
          <Logo showTagline={false} />
          <p className="mt-4 max-w-xs leading-relaxed">
            Fajas postquirúrgicas para gatos y perros. Una recuperación sin
            cono, hecha con cariño en Medellín.
          </p>
        </div>

        <FooterCol title="Tienda">
          {SHOP.map(([href, label]) => (
            <FooterLink key={href} href={href}>{label}</FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Información">
          {LEGAL.map(([href, label]) => (
            <FooterLink key={href} href={href}>{label}</FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Contacto" wide>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="-mx-2 inline-flex min-h-10 items-center gap-2.5 rounded-lg px-2 transition hover:text-brand-orange active:bg-ink/5 active:text-brand-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40">
            <WhatsAppIcon className="h-4 w-4 text-[#1faa53]" />
            314 560 2688
          </a>
          <a href="mailto:mariana.rtp@gmail.com" className="-mx-2 inline-flex min-h-10 items-center gap-2.5 rounded-lg px-2 transition hover:text-brand-orange active:bg-ink/5 active:text-brand-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40 break-all">
            <MailIcon className="h-4 w-4 shrink-0 text-brand-orange" />
            mariana.rtp@gmail.com
          </a>
          <a href="https://instagram.com/faji_cat" target="_blank" rel="noopener noreferrer" className="-mx-2 inline-flex min-h-10 items-center gap-2.5 rounded-lg px-2 transition hover:text-brand-orange active:bg-ink/5 active:text-brand-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40">
            <InstagramIcon className="h-4 w-4 text-brand-orange" />
            @faji_cat
          </a>
          <span className="-mx-2 inline-flex min-h-10 items-center gap-2.5 px-2">
            <PinIcon className="h-4 w-4 text-brand-orange" />
            Medellín, Colombia
          </span>
        </FooterCol>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-ink/8 px-5 pt-6 text-xs sm:flex-row sm:px-6">
        <p>© {new Date().getFullYear()} Fajicat · Animal Health</p>
        <p>Pagos seguros con MercadoPago</p>
      </div>
    </footer>
  );
}

function FooterCol({ title, children, wide = false }: { title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2 md:col-span-1" : undefined}>
      <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-ink">{title}</h3>
      <div className="mt-3 flex flex-col">{children}</div>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="-mx-2 inline-flex min-h-10 items-center rounded-lg px-2 transition hover:text-brand-orange active:bg-ink/5 active:text-brand-orange-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40">
      {children}
    </Link>
  );
}
