import { brandGeometry as mark } from "@/lib/brand-geometry";

type BrandMarkProps = {
  className?: string;
  /** Fixed dark surfaces, such as the header, always use the inverse mark. */
  inverse?: boolean;
};

export function BrandMark({ className = "h-12 w-12", inverse = false }: BrandMarkProps) {
  const ink = inverse ? mark.inverseInk : "var(--fg)";
  const accent = inverse ? mark.inverseAccent : "var(--primary-600)";

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
      fill="none"
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={mark.top} stroke={ink} strokeWidth={mark.outlineWidth} strokeLinecap="round" />
      <path d={mark.bottom} stroke={accent} strokeWidth={mark.outlineWidth} strokeLinecap="round" />
      <path d={mark.wave} stroke={accent} strokeWidth={mark.waveWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
