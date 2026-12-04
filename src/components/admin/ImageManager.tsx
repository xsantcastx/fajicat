"use client";

import { useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { addProductImage, deleteProductImage } from "@/app/admin/actions";
import { Alert, Spinner, buttonClasses } from "@/components/ui";

type Img = { id: string; url: string };

export function ImageManager({
  productId,
  images,
}: {
  productId: string;
  images: Img[];
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const supabase = createClient();
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${productId}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("products")
      .upload(path, file, { upsert: false });
    if (upErr) {
      setError(upErr.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("products").getPublicUrl(path);
    await addProductImage(productId, data.publicUrl);
    setUploading(false);
    e.target.value = "";
  }

  return (
    <div>
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="relative aspect-square overflow-hidden rounded-xl border border-ink/10 bg-cream"
            >
              <Image
                src={img.url}
                alt=""
                fill
                className="object-cover"
                sizes="(min-width: 640px) 160px, 50vw"
              />
              <button
                type="button"
                onClick={() => deleteProductImage(img.id, img.url, productId)}
                className="absolute right-1.5 top-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-base text-white transition active:bg-black/80"
                aria-label="Eliminar imagen"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
      <label
        aria-disabled={uploading}
        className={buttonClasses({
          variant: "secondary",
          size: "lg",
          block: true,
          className: `cursor-pointer ${images.length > 0 ? "mt-4" : ""}`,
        })}
      >
        {uploading ? (
          <>
            <Spinner /> Subiendo…
          </>
        ) : (
          "Subir imagen"
        )}
        <input
          type="file"
          accept="image/*"
          onChange={onFile}
          disabled={uploading}
          className="sr-only"
        />
      </label>
      {error && (
        <Alert tone="error" className="mt-3">
          {error}
        </Alert>
      )}
    </div>
  );
}
