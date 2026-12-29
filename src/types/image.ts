import type { ImageProps } from "next/image";

export type ImageCategory =
  | "hero-desktop"
  | "hero-mobile"
  | "carousel"
  | "course-thumbnail"
  | "product-thumbnail"
  | "portfolio"
  | "team-profile"
  | "testimonial"
  | "blog-thumbnail"
  | "background"
  | "icon"
  | "generic";

export type ImageCropMode = "at_max" | "maintain_ratio" | "force";

export interface ImageTransformPreset {
  readonly id: ImageCategory;
  readonly maxWidth: number;
  readonly widths: readonly number[];
  readonly quality: number;
  readonly crop: ImageCropMode;
  readonly format: "auto";
  readonly targetMaxKb: number;
  readonly fallbackSrc: string;
}

export interface ImageTransformOptions {
  width?: number;
  height?: number;
  quality?: number;
  crop?: ImageCropMode;
  format?: "auto" | "webp" | "avif" | "jpg" | "png";
  focus?: "auto" | "face" | "center";
  blur?: number;
}

export interface NormalizedImageSource {
  kind: "imagekit" | "local" | "api-media" | "external" | "invalid";
  originalSrc: string;
  normalizedPath: string;
  localFallbackSrc: string | null;
}

export interface ImageMetadataRecord {
  path: string;
  url: string;
  fileId?: string;
  alt: string;
  width?: number;
  height?: number;
  fileSize?: number;
  imageType?: ImageCategory;
}

export interface OptimizedImageProps
  extends Omit<ImageProps, "src" | "alt" | "placeholder"> {
  src: string;
  alt: string;
  imageType?: ImageCategory;
  fallbackSrc?: string;
  objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  placeholder?: ImageProps["placeholder"];
  fetchPriority?: "high" | "low" | "auto";
  /** Disable ImageKit URL rewriting even when globally enabled (e.g., local-only brand assets). */
  localOnly?: boolean;
}
