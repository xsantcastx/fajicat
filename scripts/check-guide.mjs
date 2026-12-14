// Guardrail: the storefront must follow the owner's official guides in
// docs/brand/ (guia-de-tallas.jpg, beneficios.jpg). Runs before every build
// (npm "prebuild"), so a change that breaks them never reaches production.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Official table, copied from docs/brand/guia-de-tallas.jpg. Change only if the owner sends a new guide.
const OFFICIAL = { XS: "1 kg", S: "2 a 3 kg", M: "3 a 4 kg", L: "4 a 5 kg", XL: "más de 5 kg" };
const ROOTS = ["src/app/(shop)", "src/components/storefront", "src/lib", "src/app/layout.tsx"];
const BANNED = [
  [/contorno (de|del) pecho/i, "sizing by chest girth (the guide is by weight)"],
  [/largo de (la )?espalda/i, "sizing by back length (the guide is by weight)"],
  [/cinta m[eé]trica/i, "tape measure (the guide is by weight)"],
  [/\b\d+\s*[–-]\s*\d+\s*cm\b/, "a size range in cm (the guide is by weight)"],
];

const files = [];
const walk = (p) => {
  if (p.includes(" 2.") || p.includes(" 2/")) return; // iCloud duplicates
  if (statSync(p).isDirectory()) readdirSync(p).forEach((f) => walk(join(p, f)));
  else if (/\.(tsx?|mdx?)$/.test(p)) files.push(p);
};
ROOTS.forEach(walk);

const errors = [];
for (const f of files) {
  const text = readFileSync(f, "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    for (const [re, why] of BANNED) if (re.test(line)) errors.push(`${f}:${i + 1}  ${why}\n    ${line.trim()}`);
    for (const mt of line.matchAll(/\b(XS|S|M|L|XL)\s+(m[aá]s de \d+ kg|\d+(?:[.,]\d+)?(?: a \d+(?:[.,]\d+)?)? kg)/g)) {
      const want = OFFICIAL[mt[1]];
      if (mt[2].toLowerCase().replace("mas", "más") !== want)
        errors.push(`${f}:${i + 1}  size ${mt[1]} says "${mt[2]}", the official guide says "${want}"`);
    }
  });
}

// The data file itself must match the official table.
const guide = readFileSync("src/lib/size-guide.ts", "utf8");
for (const [t, peso] of Object.entries(OFFICIAL)) {
  const re = new RegExp(`talla: "${t}", peso: "([^"]+)"`);
  const got = guide.match(re)?.[1];
  if (!got || got.toLowerCase() !== peso) errors.push(`src/lib/size-guide.ts  ${t} is "${got}", official is "${peso}"`);
}

if (errors.length) {
  console.error(`\n✗ Size-guide check failed (${errors.length}). The official guide is docs/brand/guia-de-tallas.jpg:\n`);
  console.error(errors.join("\n") + "\n");
  process.exit(1);
}
console.log(`✓ Size-guide check passed (${files.length} files).`);
