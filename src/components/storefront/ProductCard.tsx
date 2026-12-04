import Link from "next/link";
import { ProductThumb } from "./ProductThumb";
import { priceRange } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/productos/${product.slug}`}
      className="group block min-w-0 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm transition hover:shadow-md"
    >
      {/* 4:5 keeps most of the portrait product photos (and any text on them) in frame. */}
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        <div className="h-full w-full transition duration-300 group-hover:scale-105">
          <ProductThumb product={product} />
        </div>
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="break-words font-semibold text-ink">{product.name}</h3>
        {product.category && (
          <p className="mt-0.5 text-sm text-ink/60">{product.category.name}</p>
        )}
        <p className="mt-2 font-bold text-brand-orange">
          {priceRange(product)}
        </p>
      </div>
    </Link>
  );
}
