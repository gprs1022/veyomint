import { afterEach, describe, expect, it, vi } from "vitest";
import { getImageKitPublicConfig, getImageKitServerConfig } from "@/lib/imagekit/config";
import { imageKitLoader } from "@/lib/imagekit/image-loader";
import { snapWidthToPreset } from "@/lib/imagekit/image-presets";
import { buildOptimizedImageUrl, buildTransformString } from "@/lib/imagekit/image-url";
import {
  detectImageMimeFromBytes,
  mapPublicPathToImageKitFolder,
  sanitizeImageFilename,
} from "@/lib/imagekit/image-validation";

describe("ImageKit integration", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("keeps local paths unchanged when ImageKit flag is disabled", () => {
    process.env.NEXT_PUBLIC_IMAGEKIT_ENABLED = "false";
    process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT = "https://ik.imagekit.io/veyomint";

    expect(getImageKitPublicConfig().enabled).toBe(false);
    expect(buildOptimizedImageUrl("/creative/projects/choukhat-village-night.png")).toBe(
      "/creative/projects/choukhat-village-night.png",
    );
  });

  it("rewrites Category B local paths to deterministic ImageKit URLs when enabled", () => {
    process.env.NEXT_PUBLIC_IMAGEKIT_ENABLED = "true";
    process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT = "https://ik.imagekit.io/veyomint";

    const url = buildOptimizedImageUrl("/creative/projects/choukhat-village-night.png", {
      imageType: "portfolio",
      width: 750,
    });

    expect(url).toBe(
      "https://ik.imagekit.io/veyomint/veyomint/creative/portfolio/choukhat-village-night.png?tr=f-auto%2Cq-82%2Cw-800%2Cc-at_max",
    );
  });

  it("never rewrites Category A local-only assets even when ImageKit is enabled", () => {
    process.env.NEXT_PUBLIC_IMAGEKIT_ENABLED = "true";
    process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT = "https://ik.imagekit.io/veyomint";

    expect(buildOptimizedImageUrl("/logo.png")).toBe("/logo.png");
    expect(buildOptimizedImageUrl("/og-image.png")).toBe("/og-image.png");
    expect(buildOptimizedImageUrl("/images/placeholders/hero.svg")).toBe("/images/placeholders/hero.svg");
    expect(buildOptimizedImageUrl("/api/media/avatar-123.png")).toBe("/api/media/avatar-123.png");
  });

  it("snaps widths to standardized preset buckets for CDN cache reuse", () => {
    expect(snapWidthToPreset(750, "portfolio")).toBe(800);
    expect(snapWidthToPreset(1920, "hero-desktop")).toBe(1920);
    expect(snapWidthToPreset(3000, "hero-desktop")).toBe(1920);
    expect(snapWidthToPreset(50, "testimonial")).toBe(96);
  });

  it("produces deterministic transform strings without timestamps", () => {
    const a = buildTransformString("carousel", { width: 1200 });
    const b = buildTransformString("carousel", { width: 1200 });
    expect(a).toBe(b);
    expect(a).toBe("f-auto,q-80,w-1200,c-at_max");
  });

  it("maps public folders to canonical lowercase kebab-case ImageKit folders", () => {
    expect(mapPublicPathToImageKitFolder("/products/road-rush/screenshot-1.png")).toBe(
      "veyomint/store/products/road-rush-screenshot-1.png",
    );
    expect(sanitizeImageFilename("Three Indian Animated Worlds.PNG")).toBe(
      "three-indian-animated-worlds.png",
    );
  });

  it("detects PNG, JPEG, and WebP magic bytes and rejects SVG/text", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    const webp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const svg = new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg>");

    expect(detectImageMimeFromBytes(png)).toBe("image/png");
    expect(detectImageMimeFromBytes(jpg)).toBe("image/jpeg");
    expect(detectImageMimeFromBytes(webp)).toBe("image/webp");
    expect(detectImageMimeFromBytes(svg)).toBeNull();
  });

  it("keeps imageKitLoader safe for /api/media and local-only assets", () => {
    process.env.NEXT_PUBLIC_IMAGEKIT_ENABLED = "true";
    process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT = "https://ik.imagekit.io/veyomint";

    expect(imageKitLoader({ src: "/api/media/abc.png", width: 320 })).toBe("/api/media/abc.png");
    expect(imageKitLoader({ src: "/logo.png", width: 120 })).toBe("/logo.png");
    expect(imageKitLoader({ src: "/creative/projects/demo.png", width: 800 })).toContain(
      "ik.imagekit.io/veyomint",
    );
  });

  it("does not leak privateKey from getImageKitPublicConfig", () => {
    process.env.IMAGEKIT_PRIVATE_KEY = "private_test_secret_do_not_leak";
    const pub = getImageKitPublicConfig();
    expect("privateKey" in pub).toBe(false);
    const srv = getImageKitServerConfig();
    expect(srv.privateKey).toBe("private_test_secret_do_not_leak");
  });

  it("resolves skipped duplicate asset paths to their uploaded ImageKit aliases", () => {
    process.env.NEXT_PUBLIC_IMAGEKIT_ENABLED = "true";
    process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT = "https://ik.imagekit.io/qezvvqgyq";

    expect(buildOptimizedImageUrl("/products/road-rush/screenshot-1.png", { imageType: "product-thumbnail", width: 800 })).toBe(
      "https://ik.imagekit.io/qezvvqgyq/veyomint/store/products/road-rush-feature-graphic.png?tr=f-auto%2Cq-78%2Cw-600%2Cc-at_max",
    );
    expect(buildOptimizedImageUrl("/products/road-rush/screenshot-2.png", { imageType: "product-thumbnail", width: 800 })).toBe(
      "https://ik.imagekit.io/qezvvqgyq/veyomint/store/products/road-rush-icon.png?tr=f-auto%2Cq-78%2Cw-600%2Cc-at_max",
    );
    expect(buildOptimizedImageUrl("/marketing/home/division-creative-studio.jpg", { imageType: "carousel", width: 800 })).toBe(
      "https://ik.imagekit.io/qezvvqgyq/veyomint/academy/thumbnails/tools-desk.jpg?tr=f-auto%2Cq-80%2Cw-960%2Cc-at_max",
    );
  });
});
