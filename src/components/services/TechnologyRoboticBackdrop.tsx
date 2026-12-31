import { OptimizedImage } from "@/components/shared/OptimizedImage";
import type { ReactNode } from "react";

type Intensity = "subtle" | "medium" | "strong";

const VEIL: Record<Intensity, string> = {
  subtle:
    "from-[var(--bg-canvas)] via-[color-mix(in_srgb,var(--bg-canvas)_94%,transparent)] to-[color-mix(in_srgb,var(--bg-canvas)_72%,transparent)]",
  medium:
    "from-[var(--bg-canvas)] via-[color-mix(in_srgb,var(--bg-canvas)_88%,transparent)] to-[color-mix(in_srgb,var(--bg-canvas)_55%,transparent)]",
  strong:
    "from-[var(--bg-canvas)] via-[color-mix(in_srgb,var(--bg-canvas)_82%,transparent)] to-[color-mix(in_srgb,var(--bg-canvas)_35%,transparent)]",
};

type Props = {
  imageSrc: string;
  children: ReactNode;
  className?: string;
  imagePosition?: string;
  intensity?: Intensity;
  gradientDirection?: "to-right" | "to-left" | "to-top";
};

export function TechnologyRoboticBackdrop({
  imageSrc,
  children,
  className = "",
  imagePosition = "75% center",
  intensity = "medium",
  gradientDirection = "to-right",
}: Props) {
  const gradientClass =
    gradientDirection === "to-left"
      ? `bg-gradient-to-l ${VEIL[intensity]}`
      : gradientDirection === "to-top"
        ? `bg-gradient-to-t ${VEIL[intensity]}`
        : `bg-gradient-to-r ${VEIL[intensity]}`;

  return (
    <div className={`tech-robotic-backdrop relative isolate overflow-hidden ${className}`}>
      <OptimizedImage
        src={imageSrc}
        alt=""
        imageType="background"
        fill
        sizes="100vw"
        className="tech-robotic-backdrop__photo object-cover"
        style={{ objectPosition: imagePosition }}
      />
      <div aria-hidden="true" className={`absolute inset-0 ${gradientClass}`} />
      <div aria-hidden="true" className="tech-robotic-backdrop__grid absolute inset-0" />
      <div aria-hidden="true" className="tech-robotic-backdrop__accent absolute inset-0" />
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}