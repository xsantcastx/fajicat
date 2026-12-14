import type { SVGProps } from "react";

/*
 * Fajicat icon set — drawn for the brand, used instead of emoji.
 * 24×24 grid, 1.75 stroke, round caps/joins, currentColor.
 * Signature detail: dashed "stitch" strokes (the seams of a faja / sutures).
 * Size with className (default h-6 w-6); color with text-*.
 */

type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function Svg({ title, className, children, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      className={className ?? "h-6 w-6"}
      {...rest}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

const STITCH = { strokeDasharray: "2 2.6" } as const;

/** Brand paw: four toe beans + heart-shaped pad. */
export function PawIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <ellipse cx="6.2" cy="10" rx="1.7" ry="2.2" />
      <ellipse cx="10" cy="6.6" rx="1.8" ry="2.3" />
      <ellipse cx="14.4" cy="6.6" rx="1.8" ry="2.3" />
      <ellipse cx="18" cy="10.2" rx="1.7" ry="2.2" />
      <path d="M12.2 20.2c-1.1.9-2.6.8-3.7.2-1.6-.9-2-2.8-1.1-4.3.8-1.4 2.1-3.2 4.8-3.2s4 1.8 4.8 3.2c.9 1.5.5 3.4-1.1 4.3-1.1.6-2.6.7-3.7-.2Z" />
    </Svg>
  );
}

/** Solid paw, for decoration (uses fill). */
export function PawSolid({ className, ...p }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className ?? "h-6 w-6"} fill="currentColor" {...p}>
      <ellipse cx="6.2" cy="10" rx="2" ry="2.5" />
      <ellipse cx="10" cy="6.4" rx="2.1" ry="2.6" />
      <ellipse cx="14.4" cy="6.4" rx="2.1" ry="2.6" />
      <ellipse cx="18" cy="10.2" rx="2" ry="2.5" />
      <path d="M12.2 20.6c-1.2.9-2.8.9-4 .2-1.8-1-2.2-3.1-1.2-4.7.9-1.5 2.3-3.5 5.2-3.5s4.3 2 5.2 3.5c1 1.6.6 3.7-1.2 4.7-1.2.7-2.8.7-4-.2Z" />
    </svg>
  );
}

/** Faja: a wrap around a torso with stitched seams. */
export function FajaIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 8.5c2.4-1.6 5-2.4 8-2.4s5.6.8 8 2.4v7c-2.4 1.6-5 2.4-8 2.4s-5.6-.8-8-2.4v-7Z" />
      <path d="M4 11c2.4 1.4 5 2 8 2s5.6-.6 8-2" style={STITCH} />
      <path d="M9 6.5v11M15 6.5v11" style={STITCH} />
    </Svg>
  );
}

/** Wound protected: shield with a stitched suture. */
export function ShieldStitchIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 3 5 5.8v5.4c0 4.4 3 8.1 7 9.8 4-1.7 7-5.4 7-9.8V5.8L12 3Z" />
      <path d="M8.5 12.5h7" />
      <path d="M9.5 10.8v3.4M12 10.8v3.4M14.5 10.8v3.4" />
    </Svg>
  );
}

/** Elizabethan cone. */
export function ConeIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8.5 9.5 3.5 4.5h17l-5 5" />
      <path d="M8.5 9.5h7" />
      <circle cx="12" cy="14.5" r="4.5" />
      <path d="M10.4 14h.01M13.6 14h.01" strokeWidth={2.4} />
    </Svg>
  );
}

/** Food bowl — eats & drinks normally. */
export function BowlIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M3 12.5h18l-1.6 5.2a2 2 0 0 1-1.9 1.4H6.5a2 2 0 0 1-1.9-1.4L3 12.5Z" />
      <path d="M7.5 12.5c.4-2 2.3-3.4 4.5-3.4s4.1 1.4 4.5 3.4" />
      <path d="M12 6.2c-.6-.8-.6-1.6 0-2.4M15 7c-.6-.8-.6-1.6 0-2.4M9 7c-.6-.8-.6-1.6 0-2.4" />
    </Svg>
  );
}

/** Moon + Zz — sleeps comfortably. */
export function SleepIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M19.5 14.2A7.6 7.6 0 1 1 9.8 4.5a6 6 0 0 0 9.7 9.7Z" />
      <path d="M14.5 4h3l-3 3.5h3" />
    </Svg>
  );
}

/** Breathable fabric: woven lines with airflow. */
export function BreatheIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M3 8c2 0 2-2 4.5-2S10 8 12 8s2.5-2 4.5-2S19 8 21 8" />
      <path d="M3 13c2 0 2-2 4.5-2S10 13 12 13s2.5-2 4.5-2S19 13 21 13" />
      <path d="M3 18c2 0 2-2 4.5-2S10 18 12 18s2.5-2 4.5-2S19 18 21 18" style={STITCH} />
    </Svg>
  );
}

/** Washable: basin with water drop. */
export function WashIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M3.5 9.5h17l-1.4 8.3a2 2 0 0 1-2 1.7H6.9a2 2 0 0 1-2-1.7L3.5 9.5Z" />
      <path d="M3.5 12.5c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 1.5-1" />
      <path d="M12 3.2s-2 2.2-2 3.5a2 2 0 0 0 4 0c0-1.3-2-3.5-2-3.5Z" />
    </Svg>
  );
}

/** Easy on/off: hook-and-loop strap with arrows. */
export function EasyFitIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M3 10.5h12.5a3 3 0 0 1 0 6H8" />
      <rect x="11" y="10.5" width="7" height="6" rx="1.5" style={STITCH} />
      <path d="M8 4.5a5 5 0 0 0-4.6 3" />
      <path d="M3 5v2.8h2.8" />
    </Svg>
  );
}

/** Moves freely: pet silhouette in motion. */
export function MoveIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="14.5" cy="12" r="6" />
      <path d="M9.6 8.6c2.6.6 4.6 2.6 5.2 5.2M19.4 15.4c-2.6-.6-4.6-2.6-5.2-5.2" style={STITCH} />
      <path d="M2.5 9h3.5M2 12.5h3M3 16h3" />
    </Svg>
  );
}

/** Heart with a stitch — made with care. */
export function HeartStitchIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z" />
      <path d="M8.2 11.3c1.2 1.4 2.4 2 3.8 2s2.6-.6 3.8-2" style={STITCH} />
    </Svg>
  );
}

export function TruckIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2.5 6.5h11v9.5h-11z" />
      <path d="M13.5 9.5h4l3 3.2V16h-7" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
      <path d="M5 10h5" style={STITCH} />
    </Svg>
  );
}

export function LockIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.5v2" />
    </Svg>
  );
}

export function RulerIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="2.5" y="8" width="19" height="8" rx="1.5" />
      <path d="M6.5 8v3M10 8v4M13.5 8v3M17 8v4" />
    </Svg>
  );
}

/** Bathroom scale: sizes go by weight. */
export function ScaleIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 9.5a4 4 0 0 1 8 0" />
      <path d="M12 9.5l1.5-2" />
    </Svg>
  );
}

/** Size exchange. */
export function SwapIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 9h13l-3.5-3.5" />
      <path d="M20 15H7l3.5 3.5" />
    </Svg>
  );
}

export function CartIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.1" />
      <circle cx="9.5" cy="19.3" r="1.3" />
      <circle cx="17" cy="19.3" r="1.3" />
    </Svg>
  );
}

/** Account: head + shoulders. */
export function UserIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </Svg>
  );
}

export function BoxIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" />
      <path d="m4 7 8 4 8-4M12 11v10" />
      <path d="m8 5 8 4" style={STITCH} />
    </Svg>
  );
}

/** Stethoscope — vet guidance. */
export function VetIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6 3.5H5a1 1 0 0 0-1 1V9a4.5 4.5 0 0 0 9 0V4.5a1 1 0 0 0-1-1h-1" />
      <path d="M8.5 13.5v1.5a5 5 0 0 0 10 0v-2" />
      <circle cx="18.5" cy="10.5" r="2.2" />
    </Svg>
  );
}

export function CatIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 4.5 7.8 8a7.6 7.6 0 0 1 8.4 0L19 4.5V12a7 7 0 0 1-14 0V4.5Z" />
      <path d="M9.5 12.2h.01M14.5 12.2h.01" strokeWidth={2.4} />
      <path d="M11 15h2l-1 1-1-1ZM12 16v.8" />
      <path d="M2.5 13.5 6 14M2.5 16.5 6 15.6M21.5 13.5 18 14M21.5 16.5l-3.5-.9" />
    </Svg>
  );
}

export function DogIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8 6.2C6.4 5.2 4 5.8 3.6 8.6l-.4 3.6c-.2 1.5 1.6 2.2 2.5 1L7.5 11" />
      <path d="M16 6.2c1.6-1 4-.4 4.4 2.4l.4 3.6c.2 1.5-1.6 2.2-2.5 1L16.5 11" />
      <path d="M7.5 9.5C7.8 7 9.7 5.5 12 5.5s4.2 1.5 4.5 4v4.3a4.5 4.5 0 0 1-9 0V9.5Z" />
      <path d="M10.2 11h.01M13.8 11h.01" strokeWidth={2.4} />
      <path d="M10.8 14.2h2.4L12 15.5l-1.2-1.3ZM12 15.5v1.3" />
    </Svg>
  );
}

export function CheckIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function CloseIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function MenuIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 7h16M4 12h16M4 17h10" />
    </Svg>
  );
}

export function ArrowRightIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function ArrowLeftIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Svg>
  );
}

/** Rounded play triangle, filled — used on video tiles. */
export function PlayIcon({ className, ...p }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className} {...p}>
      <path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6Z" />
    </svg>
  );
}

/** Photo frame with the stitch motif on the mountain line. */
export function GalleryIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <circle cx="9" cy="9.5" r="1.6" />
      <path d="m4 17 4.5-4.5 3.5 3.5 2.5-2.5L20 19" strokeDasharray="2 2.6" />
    </Svg>
  );
}

export function ChatIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5Z" />
      <path d="M8.5 10.5h7M8.5 13.5h4.5" />
    </Svg>
  );
}

export function MailIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </Svg>
  );
}

export function InstagramIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17 7h.01" strokeWidth={2.6} />
    </Svg>
  );
}

export function PinIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </Svg>
  );
}

/** Official WhatsApp glyph (filled), for WhatsApp CTAs only. */
export function WhatsAppIcon({ className, ...p }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className ?? "h-5 w-5"} {...p}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.4a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z" />
    </svg>
  );
}

/**
 * Decorative stitched seam — the Fajicat signature line.
 * Use as a section divider or underline.
 */
export function StitchLine({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 12"
      preserveAspectRatio="none"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
    >
      <path d="M2 6c20-6 40 6 60 0s40-6 60 0 40 6 76 0" strokeDasharray="5 6" />
    </svg>
  );
}

/** Icon tile used in feature grids: soft tinted square + icon. */
export function IconBadge({
  children,
  tone = "orange",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "orange" | "green" | "blue" | "ink";
  className?: string;
}) {
  const tones = {
    orange: "bg-brand-orange/12 text-brand-orange-dark",
    green: "bg-brand-green/15 text-brand-green-dark",
    blue: "bg-brand-blue/20 text-[#2f8fb8]",
    ink: "bg-ink/6 text-ink",
  } as const;
  return (
    <span
      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
