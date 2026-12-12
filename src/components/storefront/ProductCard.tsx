import Link from "next/link";
import { ProductThumb } from "./ProductThumb";
import { priceRange } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { Badge, INTERACTIVE_CARD, cn } from "@/components/ui";
import { ArrowRightIcon } from "@/components/brand/icons";

export function ProductCard({ product }: { product: Product }) {
  const soldOut =
    product.variants.length > 0 && product.variants.every((v) => v.stock_qty <= 0);

  return (
    <Link
      href={`/productos/${product.slug}`}
      className={cn(
        "group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm",
        INTERACTIVE_CARD,
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/50 focus-visible:ring-offset-2",
      )}
    >
      {/* 4:5 keeps most of the portrait product photos (and any text on them) in frame. */}
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        <div className="h-full w-full transition duration-500 ease-soft motion-safe:group-hover:scale-[1.04]">
          <ProductThumb product={product} />
        </div>
        {soldOut && (
          <Badge className="absolute left-2.5 top-2.5 shadow-sm">
            Agotado
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="break-words font-semibold leading-snug text-ink">{product.name}</h3>
        {product.category && (
          <p className="mt-0.5 text-sm text-ink/55">{product.category.name}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <p className="font-bold text-brand-orange">{priceRange(product)}</p>
          <ArrowRightIcon
            aria-hidden
            className="hidden h-4 w-4 shrink-0 text-ink/30 transition group-hover:text-brand-orange motion-safe:group-hover:translate-x-0.5 sm:block"
          />
        </div>
      </div>
    </Link>
  );
}
