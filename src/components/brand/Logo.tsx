import Image from "next/image";

type LogoProps = {
  /** Height class; defaults to h-11. */
  className?: string;
  /** The tagline is unreadable at header size; drop it there. */
  showTagline?: boolean;
};

export function Logo({ className = "h-11", showTagline = true }: LogoProps) {
  return (
    <Image
      src={showTagline ? "/brand/fajicat-logo.png" : "/brand/fajicat-logo-sin-lema.png"}
      alt={showTagline ? "Fajicat — Comodidad para tu gato" : "Fajicat"}
      width={1620}
      height={630}
      priority
      className={`w-auto ${className}`}
    />
  );
}
