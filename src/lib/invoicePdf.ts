// Dependency-free PDF writer for the Fajicat "cuenta de cobro".
//
// Draws the same A4 layout as /admin/pedidos/[id]/factura using the PDF
// built-in Helvetica fonts (WinAnsi encoding, so Spanish accents work) and
// embeds the logo JPEG as-is (DCTDecode). Output works on any phone: it's a
// real file, not window.print().
import { INVOICE_ISSUER, formatCOP, type InvoiceData } from "./invoice";

// ---------- geometry helpers (PDF origin is bottom-left, units = pt) ----------
const MM = 72 / 25.4;
const PAGE_W = 210 * MM;
const PAGE_H = 297 * MM;
/** x in mm from the left edge → pt */
const X = (mm: number) => mm * MM;
/** distance in mm from the TOP edge → pt from the bottom */
const Y = (mmFromTop: number) => PAGE_H - mmFromTop * MM;

const n = (v: number) => (Math.round(v * 100) / 100).toString();

type RGB = [number, number, number];
const hex = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];
const C = {
  orange: hex("#F39C2D"),
  green: hex("#8BC34A"),
  ink: hex("#1A1A1A"),
  brand: hex("#111111"),
  dark: hex("#2B2B2B"),
  head: hex("#3A3A3A"),
  grid: hex("#DADADA"),
  rule: hex("#B8B8B8"),
  muted: hex("#888888"),
  white: hex("#FFFFFF"),
};

// ---------- Helvetica metrics (AFM widths, 1/1000 em) for ASCII 32..126 ----------
// prettier-ignore
const HELV = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
// prettier-ignore
const HELV_B = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];

type Font = "F1" | "F2"; // F1 = Helvetica, F2 = Helvetica-Bold

/** Unicode → single WinAnsi byte (falls back to "?"). */
function winAnsi(s: string): number[] {
  const special: Record<string, number> = {
    "€": 0x80, "‚": 0x82, "„": 0x84, "…": 0x85, "‘": 0x91, "’": 0x92,
    "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97,
  };
  const out: number[] = [];
  for (const ch of s.normalize("NFC")) {
    const code = ch.codePointAt(0)!;
    if (special[ch] != null) out.push(special[ch]);
    else if (code === 0x09 || code === 0x0a) out.push(0x20);
    else if (code >= 0x20 && code <= 0xff && !(code >= 0x7f && code < 0xa0))
      out.push(code);
    else out.push(0x3f);
  }
  return out;
}

function charWidth(byte: number, font: Font): number {
  const table = font === "F2" ? HELV_B : HELV;
  if (byte >= 32 && byte <= 126) return table[byte - 32];
  // Latin-1 letters: approximate with their unaccented base letter.
  const base = String.fromCharCode(byte)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  const b = base.charCodeAt(0);
  if (base.length === 1 && b >= 32 && b <= 126) return table[b - 32];
  return 556;
}

function textWidth(s: string, font: Font, size: number, tracking = 0) {
  const bytes = winAnsi(s);
  const w = bytes.reduce((sum, b) => sum + charWidth(b, font), 0);
  return (w / 1000) * size + tracking * Math.max(0, bytes.length - 1);
}

function pdfString(s: string): string {
  return (
    "(" +
    winAnsi(s)
      .map((b) => {
        if (b === 0x28 || b === 0x29 || b === 0x5c)
          return "\\" + String.fromCharCode(b);
        if (b < 0x20 || b > 0x7e) return "\\" + b.toString(8).padStart(3, "0");
        return String.fromCharCode(b);
      })
      .join("") +
    ")"
  );
}

// ---------- content stream builder ----------
class Canvas {
  ops: string[] = [];
  fill([r, g, b]: RGB) {
    this.ops.push(`${n(r)} ${n(g)} ${n(b)} rg`);
  }
  stroke([r, g, b]: RGB, width: number) {
    this.ops.push(`${n(r)} ${n(g)} ${n(b)} RG ${n(width)} w`);
  }
  rect(x: number, y: number, w: number, h: number, mode: "f" | "S" = "f") {
    this.ops.push(`${n(x)} ${n(y)} ${n(w)} ${n(h)} re ${mode}`);
  }
  line(x1: number, y1: number, x2: number, y2: number) {
    this.ops.push(`${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`);
  }
  text(
    s: string,
    x: number,
    y: number,
    font: Font,
    size: number,
    opts: { align?: "left" | "center" | "right"; tracking?: number } = {},
  ) {
    const tracking = opts.tracking ?? 0;
    const w = textWidth(s, font, size, tracking);
    const dx = opts.align === "center" ? -w / 2 : opts.align === "right" ? -w : 0;
    this.ops.push(
      `BT /${font} ${n(size)} Tf ${n(tracking)} Tc ${n(x + dx)} ${n(y)} Td ${pdfString(s)} Tj ET`,
    );
  }
  /** Rounded "hill" from the CSS footer: left edge straight, two elliptic arcs. */
  hill(x: number, yb: number, w: number, h: number) {
    const k = 0.5523;
    const lx = w / 3; // top-left radius x
    const rx = (2 * w) / 3; // top-right radius x
    const ry = (2 * h) / 3; // both corners' radius y
    const top = yb + h;
    const startY = yb + h - ry;
    const px = x + lx;
    this.ops.push(
      [
        `${n(x)} ${n(yb)} m`,
        `${n(x)} ${n(startY)} l`,
        `${n(x)} ${n(startY + ry * k)} ${n(px - lx * k)} ${n(top)} ${n(px)} ${n(top)} c`,
        `${n(px + rx * k)} ${n(top)} ${n(x + w)} ${n(startY + ry * k)} ${n(x + w)} ${n(startY)} c`,
        `${n(x + w)} ${n(yb)} l h f`,
      ].join(" "),
    );
  }
  image(name: string, x: number, y: number, w: number, h: number) {
    this.ops.push(`q ${n(w)} 0 0 ${n(h)} ${n(x)} ${n(y)} cm /${name} Do Q`);
  }
}

// ---------- JPEG header parsing (for DCTDecode embedding) ----------
type Jpeg = { data: Uint8Array; width: number; height: number; comps: number };

export function parseJpeg(data: Uint8Array): Jpeg | null {
  if (data[0] !== 0xff || data[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < data.length) {
    if (data[i] !== 0xff) return null;
    const marker = data[i + 1];
    const len = (data[i + 2] << 8) | data[i + 3];
    // SOF0..SOF15 except DHT(C4), JPG(C8), DAC(CC)
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc
    ) {
      return {
        data,
        height: (data[i + 5] << 8) | data[i + 6],
        width: (data[i + 7] << 8) | data[i + 8],
        comps: data[i + 9],
      };
    }
    i += 2 + len;
  }
  return null;
}

// ---------- page layout ----------
function drawInvoice(c: Canvas, inv: InvoiceData, logo: Jpeg | null) {
  const left = 22;
  const right = 210 - 22;

  // Decorative corners
  c.fill(C.orange);
  c.rect(0, Y(14), X(14), X(14));
  c.rect(0, Y(28), X(4), X(14));
  c.fill(C.green);
  c.rect(X(210 - 42), Y(20), X(42), X(16));

  // Header: brand + tagline
  c.fill(C.brand);
  c.text("FAJICAT", X(left), Y(24 + 13), "F2", 44, { tracking: -1.1 });
  c.fill(C.ink);
  const tagCenter = 210 - 22 - 48 - 20;
  c.text("Comodidad para tu", X(tagCenter), Y(24 + 12), "F2", 11, { align: "center" });
  c.text("mascota", X(tagCenter), Y(24 + 17), "F2", 11, { align: "center" });

  // Divider
  c.stroke(C.rule, 1.5);
  c.line(X(left), Y(54), X(right), Y(54));

  // Title block (shrink long names to fit)
  let titleSize = 16;
  while (titleSize > 9 && textWidth(inv.clientName, "F2", titleSize) > X(right - left))
    titleSize -= 1;
  c.fill(C.ink);
  c.text(inv.clientName, X(105), Y(66), "F2", titleSize, { align: "center" });
  c.text("CUENTA DE COBRO", X(105), Y(73), "F2", 10, { align: "center", tracking: 1.1 });

  // Meta
  const lines = [INVOICE_ISSUER.phone, INVOICE_ISSUER.email, INVOICE_ISSUER.city];
  lines.forEach((t, i) => c.text(t, X(left), Y(85 + i * 5.5), "F1", 10));
  c.fill(C.muted);
  c.rect(X(right - 18), Y(83), X(18), 1.5);
  c.fill(C.ink);
  c.text(`Fecha: ${inv.date}`, X(right), Y(96), "F1", 10, { align: "right" });

  // Items table
  const tableTop = 104;
  const tableW = right - left;
  const cols = [0.4, 0.2, 0.2, 0.2].map((f) => f * tableW);
  const colX = cols.reduce<number[]>((acc, w, i) => [...acc, acc[i] + w], [left]);
  const headH = 12;
  const rowH = 13;

  c.fill(C.head);
  c.rect(X(left), Y(tableTop + headH), X(tableW), X(headH));
  c.fill(C.white);
  ["TALLAS", "CANTIDAD", "PRECIO", "TOTAL"].forEach((h, i) => {
    const y = Y(tableTop + headH / 2 + 1.3);
    if (i === 0) c.text(h, X(colX[0] + 6), y, "F2", 10.5, { tracking: 0.75 });
    else c.text(h, X(colX[i] + cols[i] / 2), y, "F2", 10.5, { align: "center", tracking: 0.75 });
  });

  c.stroke(C.grid, 0.75);
  inv.rows.forEach((r, ri) => {
    const top = tableTop + headH + ri * rowH;
    const yText = Y(top + rowH / 2 + 1.3);
    c.fill(C.ink);
    c.text(r.label, X(colX[0] + 6), yText, "F1", 10.5);
    const cells = [
      String(r.quantity),
      formatCOP(r.unit_price),
      r.line_total === 0 ? "$0" : formatCOP(r.line_total),
    ];
    cells.forEach((v, i) =>
      c.text(v, X(colX[i + 1] + cols[i + 1] / 2), yText, "F1", 10.5, { align: "center" }),
    );
    c.line(X(left), Y(top + rowH), X(right), Y(top + rowH));
  });
  const tableBottom = tableTop + headH + inv.rows.length * rowH;
  colX.forEach((x) => c.line(X(x), Y(tableTop + headH), X(x), Y(tableBottom)));

  // Summary: payment methods + totals
  const sumTop = tableBottom + 9;
  c.fill(C.ink);
  c.text("Métodos de pago", X(left), Y(sumTop + 5), "F2", 14);
  c.text(INVOICE_ISSUER.bank, X(left), Y(sumTop + 13), "F1", 10);
  c.text(INVOICE_ISSUER.account, X(left), Y(sumTop + 19), "F1", 10);

  const totals: string[] = [`Subtotal: ${formatCOP(inv.subtotal)}`];
  if (inv.shipping > 0) totals.push(`Envío: ${formatCOP(inv.shipping)}`);
  totals.push(`${inv.totalLabel}: ${formatCOP(inv.total)}`);
  const boxW = 75;
  const boxX = right - boxW;
  const boxRowH = 12;
  c.stroke(C.rule, 0.75);
  totals.forEach((t, i) => {
    const top = sumTop + i * boxRowH;
    c.rect(X(boxX), Y(top + boxRowH), X(boxW), X(boxRowH), "S");
    c.fill(C.ink);
    c.text(t, X(boxX + 6), Y(top + boxRowH / 2 + 1.5), "F2", 12);
  });

  // Logo bottom-right
  if (logo) {
    const w = 58;
    const h = (w * logo.height) / logo.width;
    c.image("Im1", X(right + 22 - 18 - w), X(22), X(w), X(h));
  }

  // Footer hills + bar
  c.fill(C.orange);
  c.hill(0, X(6), X(30), X(16));
  c.fill(C.dark);
  c.hill(X(16), X(6), X(34), X(20));
  c.fill(C.green);
  c.rect(0, X(6), PAGE_W, X(5));
}

// ---------- file assembly ----------
export function renderInvoicePdf(inv: InvoiceData, logoBytes?: Uint8Array | null): Uint8Array {
  const logo = logoBytes ? parseJpeg(logoBytes) : null;
  const canvas = new Canvas();
  drawInvoice(canvas, inv, logo);
  const content = new TextEncoder().encode(canvas.ops.join("\n"));

  const enc = new TextEncoder();
  const objects: Uint8Array[][] = [];
  const add = (...parts: (string | Uint8Array)[]) => {
    objects.push(parts.map((p) => (typeof p === "string" ? enc.encode(p) : p)));
    return objects.length;
  };

  const catalog = add("<< /Type /Catalog /Pages 2 0 R >>");
  add("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  const xobj = logo ? "/XObject << /Im1 7 0 R >>" : "";
  add(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(PAGE_W)} ${n(PAGE_H)}] ` +
      `/Resources << /Font << /F1 5 0 R /F2 6 0 R >> ${xobj} >> /Contents 4 0 R >>`,
  );
  add(`<< /Length ${content.length} >>\nstream\n`, content, "\nendstream");
  add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  if (logo) {
    const cs =
      logo.comps === 1 ? "/DeviceGray" : logo.comps === 4 ? "/DeviceCMYK" : "/DeviceRGB";
    const decode = logo.comps === 4 ? " /Decode [1 0 1 0 1 0 1 0]" : "";
    add(
      `<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} ` +
        `/ColorSpace ${cs} /BitsPerComponent 8 /Filter /DCTDecode${decode} /Length ${logo.data.length} >>\nstream\n`,
      logo.data,
      "\nendstream",
    );
  }
  const info = add(
    `<< /Title ${pdfString(`Cuenta de cobro - ${inv.clientName}`)} /Producer (Fajicat) >>`,
  );

  // Header + binary-marker comment (raw bytes, not UTF-8).
  const chunks: Uint8Array[] = [
    new Uint8Array([...enc.encode("%PDF-1.4\n%"), 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]),
  ];
  let offset = chunks[0].length;
  const offsets: number[] = [];
  objects.forEach((parts, i) => {
    offsets.push(offset);
    const pieces = [enc.encode(`${i + 1} 0 obj\n`), ...parts, enc.encode("\nendobj\n")];
    pieces.forEach((p) => {
      chunks.push(p);
      offset += p.length;
    });
  });
  const xref =
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
    offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("") +
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\n` +
    `startxref\n${offset}\n%%EOF\n`;
  chunks.push(enc.encode(xref));

  const total = chunks.reduce((s, ch) => s + ch.length, 0);
  const out = new Uint8Array(total);
  let p = 0;
  for (const ch of chunks) {
    out.set(ch, p);
    p += ch.length;
  }
  return out;
}
