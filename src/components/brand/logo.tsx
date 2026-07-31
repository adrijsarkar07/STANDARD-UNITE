import Image from "next/image";
import type { BrandToken } from "./types";
import { BRAND } from "@/lib/tokens";

export type LogoVariant = "full" | "mono-white" | "mono-blue" | "icon";

interface LogoProps {
  variant?: LogoVariant;
  width?: number;
  height?: number;
  className?: string;
  /** Hide wordmark, show only the mark (for avatars/favicon). */
  markOnly?: boolean;
}

const ASSETS: Record<LogoVariant, { src: string; alt: string }> = {
  full: { src: BRAND.logo, alt: "Unite Mart" },
  "mono-white": { src: BRAND.logoMonoWhite, alt: "Unite Mart" },
  "mono-blue": { src: BRAND.logoMonoBlue, alt: "Unite Mart" },
  icon: { src: BRAND.avatar, alt: "Standard Unite" },
};

export default function Logo({ variant = "full", width = 180, height = 48, className, markOnly = false }: LogoProps) {
  const asset = ASSETS[variant];
  return (
    <Image
      src={asset.src}
      alt={asset.alt}
      width={markOnly ? height : width}
      height={height}
      className={className}
      data-logo-variant={variant}
    />
  );
}

// Re-export helper for consumers needing asset paths.
export { ASSETS as LOGO_ASSETS, BRAND };
export type { BrandToken };
