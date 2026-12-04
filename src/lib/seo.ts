// Shared SEO facts + schema.org JSON-LD builders.
// Keep NAP (name, address, phone) identical to the Google Business Profile.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://fajicat.com").replace(/\/$/, "");

export const BUSINESS = {
  name: "Fajicat",
  legalName: "Fajicat",
  tagline: "Fajas postquirúrgicas para gatos y perros",
  phone: "+57 314 560 2688",
  email: "mariana.rtp@gmail.com",
  city: "Medellín",
  region: "Antioquia",
  regionCode: "CO-ANT",
  country: "CO",
  geo: { lat: 6.2442, lng: -75.5812 },
  instagram: "https://instagram.com/faji_cat",
  whatsapp: `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573145602688"}`,
} as const;

/** Biggest Colombian cities, used for areaServed so Google ties us to them. */
const CITIES = [
  "Medellín", "Bogotá", "Cali", "Barranquilla", "Cartagena", "Bucaramanga",
  "Pereira", "Manizales", "Armenia", "Cúcuta", "Ibagué", "Santa Marta",
  "Villavicencio", "Pasto", "Montería", "Neiva", "Envigado", "Itagüí",
  "Bello", "Rionegro", "Sabaneta",
];

export const SEO_KEYWORDS = [
  "faja postquirúrgica para gatos",
  "faja postquirúrgica para perros",
  "faja postoperatoria gato",
  "faja postoperatoria perro",
  "body postquirúrgico mascotas",
  "alternativa al cono isabelino",
  "collar isabelino alternativa",
  "faja esterilización gata",
  "ropa postquirúrgica mascotas",
  "faja para gatos Colombia",
  "faja para perros Medellín",
  "Fajicat",
];

const ORG_ID = `${SITE_URL}/#organization`;

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "Store"],
        "@id": ORG_ID,
        name: BUSINESS.name,
        legalName: BUSINESS.legalName,
        description:
          "Fajas postquirúrgicas para gatos y perros: la alternativa cómoda al cono isabelino. Hechas en Medellín, con envíos a toda Colombia.",
        url: SITE_URL,
        logo: `${SITE_URL}/logo.jpg`,
        image: `${SITE_URL}/hero.jpg`,
        telephone: BUSINESS.phone,
        email: BUSINESS.email,
        priceRange: "$$",
        currenciesAccepted: "COP",
        paymentAccepted: "Tarjeta de crédito, PSE, Efectivo, Transferencia",
        address: {
          "@type": "PostalAddress",
          addressLocality: BUSINESS.city,
          addressRegion: BUSINESS.region,
          addressCountry: BUSINESS.country,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: BUSINESS.geo.lat,
          longitude: BUSINESS.geo.lng,
        },
        areaServed: [
          { "@type": "Country", name: "Colombia" },
          ...CITIES.map((name) => ({ "@type": "City", name })),
        ],
        sameAs: [BUSINESS.instagram],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: BUSINESS.phone,
          contactType: "customer service",
          areaServed: "CO",
          availableLanguage: ["es"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: BUSINESS.name,
        inLanguage: "es-CO",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

export function faqLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Inicio", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path}`,
    })),
  };
}

export function galleryLd(images: { src: string; alt: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    name: "Pacientes Fajicat",
    description: "Gatos y perros en Colombia recuperándose con su faja postquirúrgica Fajicat.",
    url: `${SITE_URL}/galeria`,
    publisher: { "@id": ORG_ID },
    image: images.slice(0, 30).map((i) => ({
      "@type": "ImageObject",
      contentUrl: i.src.startsWith("http") ? i.src : `${SITE_URL}${i.src}`,
      caption: i.alt,
    })),
  };
}
