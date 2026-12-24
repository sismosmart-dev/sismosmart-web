import { brandGeometry as mark } from "@/lib/brand-geometry";

type BrandMarkProps = {
  className?: string;
  /** Fixed dark surfaces, such as the header, always use the inverse mark. */
  inverse?: boolean;
};

export function BrandMark({ className = "h-12 w-12", inverse = false }: BrandMarkProps) {
  const hook = inverse ? mark.inverseHookColor : "var(--brand-hook)";

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
      fill="none"
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={mark.top} stroke={hook} strokeWidth={mark.hookWidth} strokeLinecap="round" />
      <path d={mark.bottom} stroke={hook} strokeWidth={mark.hookWidth} strokeLinecap="round" />
      <path d={mark.wave} stroke={mark.waveColor} strokeWidth={mark.waveWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
