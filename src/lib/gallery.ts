// Curated customer photos/clips from @faji_cat (Instagram stories), cropped
// out of their story frames and lightly enhanced. Files live in /public/gallery.

export type GalleryItem = {
  id: string;
  src: string;
  w: number;
  h: number;
  alt: string;
  /** Present on video items: MP4 path; `src` is then its poster frame. */
  video?: string;
};

const photo = (n: number, w: number, h: number, alt: string): GalleryItem => {
  const id = `p${String(n).padStart(2, "0")}`;
  return { id, src: `/gallery/${id}.jpg`, w, h, alt };
};

const clip = (n: number, w: number, h: number, alt: string): GalleryItem => {
  const id = `v${String(n).padStart(2, "0")}`;
  return { id, src: `/gallery/${id}.jpg`, video: `/gallery/${id}.mp4`, w, h, alt };
};

export const GALLERY_PHOTOS: GalleryItem[] = [
  photo(1, 1000, 1340, "Gato atigrado mirando a la cámara con su faja Fajicat"),
  photo(2, 946, 1680, "Gato negro descansando en una canasta azul con su faja"),
  photo(3, 816, 1052, "Gata tricolor sentada con faja lila"),
  photo(4, 1026, 642, "Gato blanco y negro con faja de leopardo"),
  photo(5, 1110, 834, "Gata carey junto a su plato de comida, con faja"),
  photo(6, 828, 430, "Gato persa naranja recostado con su faja"),
  photo(7, 1034, 816, "Dos gatos en una silla blanca, uno con faja"),
  photo(8, 1082, 1434, "Gato naranja en el sofá con faja de corazones"),
  photo(9, 1092, 566, "Gato negro con faja rosada en el sofá"),
  photo(10, 1110, 836, "Gato naranja recostado en el sofá con su faja"),
  photo(11, 1110, 676, "Gato naranja descansando en un cojín"),
  photo(12, 1110, 1058, "Gata sentada con faja azul estampada"),
  photo(13, 1110, 1658, "Gato acostado sobre una alfombra de cebra con su faja"),
  photo(14, 970, 1148, "Dos gatas en recuperación descansando con sus fajas"),
  photo(15, 972, 1218, "Perro yorkshire con su faja Fajicat"),
  photo(16, 1186, 886, "Gato atigrado caminando sobre la cama con su faja"),
  photo(17, 1200, 1254, "Gato junto a la ventana con faja fucsia"),
  photo(18, 1186, 846, "Gato descansando con faja de patitas"),
  photo(19, 972, 1036, "Gata junto al rascador con su faja"),
  photo(20, 1200, 1502, "Gatito atigrado con faja fucsia sobre la cama"),
  photo(21, 896, 596, "Gato ragdoll recostado en el piso con su faja"),
  photo(22, 1200, 1226, "Gato de ojos azules sobre un tapete rojo con su faja"),
  photo(23, 1200, 1498, "Gato siamés mestizo sobre un tapete rojo"),
  photo(24, 1066, 958, "Gata carey recibiendo mimos durante su recuperación"),
  photo(25, 994, 436, "Gata durmiendo sobre una manta azul con su faja"),
  photo(26, 884, 492, "Gato con faja estampada descansando"),
  photo(27, 1066, 618, "Gato gris durmiendo junto a su juguete"),
  photo(28, 1090, 1184, "Gata tricolor con faja de leopardo y estrellas"),
  photo(29, 1064, 1044, "Gato atigrado durmiendo profundo con su faja"),
  photo(30, 1066, 1066, "Gato atigrado en el sofá con su faja"),
  photo(31, 1066, 842, "Gato atigrado en un sofá negro con faja de corazones"),
  photo(32, 1066, 534, "Gato siamés descansando en el piso con su faja"),
  photo(33, 706, 886, "Gato negro sentado con faja rosada"),
  photo(34, 794, 924, "Gato siamés de cerca con su faja"),
  photo(35, 706, 764, "Gato naranja y blanco sentado con faja de corazones"),
  photo(36, 1066, 980, "Dos gatos descansando en la cama, uno con faja"),
];

export const GALLERY_VIDEOS: GalleryItem[] = [
  clip(1, 466, 840, "Video: gato caminando por la casa con su faja"),
  clip(2, 296, 572, "Video: gato negro comiendo con su faja puesta"),
  clip(3, 396, 698, "Video: gata tricolor moviéndose con su faja lila"),
  clip(4, 344, 652, "Video: gato con faja de leopardo"),
  clip(5, 328, 466, "Video: gato con faja rosada"),
];

/** Photos with a video slotted in every few tiles, for the "Todo" view. */
export function mixedGallery(): GalleryItem[] {
  const out: GalleryItem[] = [];
  let v = 0;
  GALLERY_PHOTOS.forEach((p, i) => {
    out.push(p);
    if ((i + 1) % 7 === 3 && v < GALLERY_VIDEOS.length) out.push(GALLERY_VIDEOS[v++]);
  });
  return out.concat(GALLERY_VIDEOS.slice(v));
}

/** Hand-picked tiles for the home page teaser. */
export const GALLERY_TEASER = ["p08", "p20", "p02", "p35", "p17", "p15"].map(
  (id) => GALLERY_PHOTOS.find((p) => p.id === id)!,
);

/**
 * Approved items synced from Instagram (newest first). Returns [] when the
 * table is missing or Supabase is not configured, so the page never breaks.
 */
export async function getInstagramGallery(): Promise<GalleryItem[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  const { createClient } = await import("@supabase/supabase-js");
  const { data, error } = await createClient(url, key)
    .from("instagram_media")
    .select("id, media_type, url, poster_url, width, height, caption")
    .eq("status", "approved")
    .order("taken_at", { ascending: false, nullsFirst: false })
    .limit(200);
  if (error || !data) return [];
  return data.map((m) => {
    const alt = captionAlt(m.caption, m.media_type === "video");
    return m.media_type === "video"
      ? { id: `ig-${m.id}`, src: m.poster_url ?? "", video: m.url, w: m.width, h: m.height, alt }
      : { id: `ig-${m.id}`, src: m.url, w: m.width, h: m.height, alt };
  });
}

const GRAPHEMES = new Intl.Segmenter("es", { granularity: "grapheme" });

/**
 * First `max` characters as people see them. `slice` counts UTF-16 units and
 * can cut an emoji in half; half an emoji cannot be written into the HTML, so
 * the server and the browser ended up with different alt texts.
 */
function clipText(text: string, max: number) {
  const whole = text.replace(
    /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
    "",
  );
  const parts: string[] = [];
  for (const { segment } of GRAPHEMES.segment(whole)) {
    if (parts.length >= max) break;
    parts.push(segment);
  }
  return parts.join("").trim();
}

function captionAlt(caption: string | null, video: boolean) {
  const first = clipText(caption?.split("\n")[0].replace(/#\S+/g, "").trim() ?? "", 120);
  const base = first.length > 3 ? first : "Mascota con su faja Fajicat";
  return video ? `Video: ${base}` : base;
}
