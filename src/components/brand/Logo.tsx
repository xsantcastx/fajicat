import Image from "next/image";

type LogoProps = {
  className?: string;
  // Kept for API compatibility; the full logo lockup already includes the tagline.
  showTagline?: boolean;
};

export function Logo({ className = "" }: LogoProps) {
  return (
    <Image
      src="/brand/fajicat-logo.png"
      alt="Fajicat — Comodidad para tu gato"
      width={1620}
      height={630}
      priority
      className={`h-11 w-auto ${className}`}
    />
  );
}
