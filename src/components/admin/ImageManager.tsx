"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { addProductImage, deleteProductImage } from "@/app/admin/actions";
import { Alert, Button, Spinner, buttonClasses } from "@/components/ui";
import { CloseIcon } from "@/components/brand/icons";

const MAX_SIDE = 1600;

/** Downscale big photos (phone cameras) to ≤1600px JPEG before uploading. */
async function shrinkImage(file: File): Promise<{ blob: Blob; ext: string }> {
  const original = { blob: file as Blob, ext: file.name.split(".").pop() ?? "jpg" };
  if (!file.type.startsWith("image/") || /gif|svg/.test(file.type)) return original;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    if (scale === 1) {
      bmp.close();
      return original;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) =>
      canvas.toBlob(r, "image/jpeg", 0.85),
    );
    return blob && blob.size < file.size ? { blob, ext: "jpg" } : original;
  } catch {
    return original;
  }
}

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
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const router = useRouter();

  async function remove(img: Img) {
    setRemovingId(img.id);
    setError(null);
    const res = await deleteProductImage(img.id, img.url, productId);
    setRemovingId(null);
    setConfirmId(null);
    if (res.error) setError(res.error);
    router.refresh();
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const supabase = createClient();
    const { blob, ext } = await shrinkImage(file);
    const path = `${productId}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("products")
      .upload(path, blob, { upsert: false, contentType: blob.type || undefined });
    if (upErr) {
      setError(upErr.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("products").getPublicUrl(path);
    const res = await addProductImage(productId, data.publicUrl);
    if (res.error) setError(res.error);
    setUploading(false);
    e.target.value = "";
    router.refresh();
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
              {removingId === img.id ? (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80">
                  <Spinner className="h-6 w-6 text-ink" />
                </div>
              ) : confirmId === img.id ? (
                <div className="absolute inset-0 flex flex-col items-stretch justify-center gap-2 bg-white/90 p-2">
                  <p className="text-center text-sm font-medium text-ink">¿Eliminar imagen?</p>
                  <Button variant="danger" size="sm" onClick={() => remove(img)}>
                    Sí, eliminar
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setConfirmId(null)}>
                    No
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmId(img.id)}
                  className="absolute right-1.5 top-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-base text-white transition active:bg-black/80"
                  aria-label="Eliminar imagen"
                >
                  <CloseIcon className="h-5 w-5" />
                </button>
              )}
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
