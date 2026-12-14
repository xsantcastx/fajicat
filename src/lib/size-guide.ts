/**
 * THE size guide. Single source of truth, copied from the owner's official
 * image `docs/brand/guia-de-tallas.jpg`. Sizes go by WEIGHT (and age as a
 * hint), never by centimetres. `npm run check:guide` fails the build if any
 * storefront file talks about tape measures or cm sizing again.
 */
export type Talla = "XS" | "S" | "M" | "L" | "XL";

export const SIZE_GUIDE: readonly {
  talla: Talla;
  /** Label as printed on the official guide. */
  peso: string;
  edad: string;
  /** Upper weight limit in kg used by the size picker (Infinity for XL). */
  maxKg: number;
}[] = [
  { talla: "XS", peso: "1 kg", edad: "4 a 6 meses", maxKg: 1.5 },
  { talla: "S", peso: "2 a 3 kg", edad: "6 meses a 1 año", maxKg: 3 },
  { talla: "M", peso: "3 a 4 kg", edad: "Más de 8 meses", maxKg: 4 },
  { talla: "L", peso: "4 a 5 kg", edad: "Más de 2 años", maxKg: 5 },
  { talla: "XL", peso: "Más de 5 kg", edad: "Más de 2 años", maxKg: Infinity },
];

/** The official note, word for word in meaning. */
export const SIZE_NOTE =
  "La talla también depende del tamaño y de la cantidad de pelo de tu mascota. Si necesitas ayuda, escríbenos y te asesoramos.";

/** How to weigh a cat at home, the easy way: you, then you holding the cat. */
export const WEIGH_STEPS = [
  "Súbete a la báscula tú solo y anota tu peso.",
  "Súbete otra vez cargando a tu gato.",
  "Resta los dos números: ese es el peso de tu gato.",
] as const;

export const SIZE_LIMITS = { min: 0.5, max: 8, step: 0.1 } as const;

/**
 * Weight in kg → size. On a shared boundary (3, 4, 5 kg) or within 0.2 kg of
 * it, `next` offers the bigger size for long-haired or larger-framed cats, as
 * the official note says.
 */
export function sizeForWeight(kg: number) {
  if (!(kg > 0)) return null;
  const i = SIZE_GUIDE.findIndex((s) => kg <= s.maxKg);
  const row = SIZE_GUIDE[i];
  const nearTop = row.maxKg !== Infinity && kg > row.maxKg - 0.2 && i < SIZE_GUIDE.length - 1;
  return { talla: row.talla, row, next: nearTop ? SIZE_GUIDE[i + 1].talla : null };
}

/** "XS 1 kg, S 2 a 3 kg, …": the table as one sentence, for copy. */
export const SIZE_LINE = SIZE_GUIDE.map((r) => `${r.talla} ${r.peso.toLowerCase()}`).join(", ");

/** Product benefits, only from the owner's image `docs/brand/beneficios.jpg`. */
export const BENEFITS = [
  "Material liviano y fresco (algodón)",
  "Reduce el estrés: no limita el movimiento",
  "Cierre ergonómico en velcro",
  "Evita lameduras, arañazos y contaminación de la herida",
  "Puede hacer sus necesidades sin impedimentos ni ensuciarse",
  "Variedad de tallas y diversos diseños",
] as const;
