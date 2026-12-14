import { Card } from "@/components/ui";
import { HowToMeasure } from "./HowToMeasure";

export const SIZE_ROWS = [
  { talla: "XS", largo: "18 – 22 cm", contorno: "20 – 26 cm" },
  { talla: "S", largo: "23 – 28 cm", contorno: "27 – 34 cm" },
  { talla: "M", largo: "29 – 34 cm", contorno: "35 – 42 cm" },
  { talla: "L", largo: "35 – 40 cm", contorno: "43 – 50 cm" },
  { talla: "XL", largo: "41 – 48 cm", contorno: "51 – 60 cm" },
];

export function SizeGuide() {
  return (
    <Card className="mt-14 rounded-3xl">
      <SizeGuideContent />
    </Card>
  );
}

export function SizeGuideContent() {
  return (
    <>
      <h2 className="text-xl font-bold text-ink sm:text-2xl">
        ¿Cómo medir a tu mascota?
      </h2>
      <p className="mt-2 text-ink/70">
        Con una cinta métrica toma estas dos medidas y búscalas en la tabla:
      </p>
      <HowToMeasure className="mt-5" />
      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/10">
        <table className="w-full min-w-[20rem] text-sm">
          <thead className="bg-cream text-left text-ink/60">
            <tr>
              <th className="px-3 py-3 sm:px-4">Talla</th>
              <th className="px-3 py-3 sm:px-4">Largo espalda</th>
              <th className="px-3 py-3 sm:px-4">Contorno pecho</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {SIZE_ROWS.map((r) => (
              <tr key={r.talla}>
                <td className="px-3 py-3 font-semibold text-brand-orange sm:px-4">
                  {r.talla}
                </td>
                <td className="whitespace-nowrap px-3 py-3 sm:px-4">{r.largo}</td>
                <td className="whitespace-nowrap px-3 py-3 sm:px-4">{r.contorno}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink/55">
        * Medidas de referencia. Si tu mascota está entre dos tallas, elige la
        más grande o escríbenos por WhatsApp y te ayudamos.
      </p>
    </>
  );
}
