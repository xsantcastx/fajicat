import type { Metadata, Viewport } from "next";
import { Poppins, Pacifico } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { MetaPixel } from "@/components/MetaPixel";
import { CookieConsent } from "@/components/CookieConsent";
import { MotionProvider } from "@/components/motion";
import "./globals.css";
import { JsonLd } from "@/components/JsonLd";
import { SEO_KEYWORDS, organizationLd } from "@/lib/seo";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const pacifico = Pacifico({
  variable: "--font-pacifico",
  subsets: ["latin"],
  weight: "400",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const TITLE = "Faja postquirúrgica para gatos y perros en Colombia | Fajicat";
const DESCRIPTION =
  "Fajas postquirúrgicas para gatos y perros: la alternativa cómoda al cono isabelino tras la esterilización o cirugía. Hechas en Medellín, envíos a toda Colombia. Tallas XS a XL.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s" },
  description: DESCRIPTION,
  applicationName: "Fajicat",
  keywords: SEO_KEYWORDS,
  category: "Mascotas",
  formatDetection: { telephone: true },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION to the code from Google Search Console.
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  other: {
    "geo.region": "CO-ANT",
    "geo.placename": "Medellín",
    "geo.position": "6.2442;-75.5812",
    ICBM: "6.2442, -75.5812",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "es_CO",
    siteName: "Fajicat",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fafaf7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-CO"
      className={`${poppins.variable} ${pacifico.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink">
        <JsonLd data={organizationLd()} />
        <MotionProvider>
          {children}
          <CookieConsent />
        </MotionProvider>
        <Analytics />
        <MetaPixel />
      </body>
    </html>
  );
}
