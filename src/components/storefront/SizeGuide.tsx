import { Card } from "@/components/ui";
import { SizePicker, type SizeStatus } from "./SizePicker";

/** Product-page size guide: the official weight/age guide with the size picker. */
export function SizeGuide() {
  return (
    <Card className="mt-14 rounded-3xl">
      <SizeGuideContent />
    </Card>
  );
}

export function SizeGuideContent({
  onPick,
  availability,
}: {
  onPick?: (talla: string) => void;
  availability?: (talla: string) => SizeStatus;
}) {
  return (
    <>
      <h2 className="text-2xl font-bold text-ink">¿Qué talla es tu gato?</h2>
      <p className="mt-2 text-lg text-ink/75">La talla va por su peso. Mueve la barra hasta su peso y te la decimos.</p>
      <SizePicker className="mt-5" onPick={onPick} availability={availability} />
    </>
  );
}
