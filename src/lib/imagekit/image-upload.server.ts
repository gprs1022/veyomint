import crypto from "node:crypto";
import { getImageKitServerConfig } from "./config";
import {
  detectImageMimeFromBytes,
  MAX_IMAGE_DIMENSION_PX,
  MAX_IMAGEKIT_UPLOAD_BYTES,
  readImageDimensions,
  sanitizeImageFilename,
  type AllowedImageMimeType,
} from "./image-validation";

export interface ImageKitUploadAuthParams {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
  urlEndpoint: string;
  folder: string;
}

export interface ImageKitUploadResult {
  fileId: string;
  name: string;
  filePath: string;
  url: string;
  width: number;
  height: number;
  size: number;
  mimeType: AllowedImageMimeType;
}

/**
 * Generates short-lived HMAC-SHA1 upload authentication parameters for ImageKit.
 * Strictly server-side: never returns IMAGEKIT_PRIVATE_KEY.
 */
export function createImageKitUploadAuth(folder = "veyomint/shared/marketing"): ImageKitUploadAuthParams {
  const config = getImageKitServerConfig();
  if (!config.hasPrivateKey) {
    throw new Error("ImageKit server credentials are not configured.");
  }

  const token = crypto.randomUUID();
  // Short-lived expiry (5 minutes from now, Unix seconds)
  const expire = Math.floor(Date.now() / 1000) + 300;
  const signature = crypto
    .createHmac("sha1", config.privateKey)
    .update(`${token}${expire}`)
    .digest("hex");

  const safeFolder =
    folder
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9/_-]+/g, "")
      .replace(/\/+/g, "/")
      .replace(/^\/+|\/+$/g, "") || `${config.folderPrefix}/shared/marketing`;

  return {
    token,
    expire,
    signature,
    publicKey: config.publicKey,
    urlEndpoint: config.urlEndpoint,
    folder: safeFolder,
  };
}

/**
 * Validates raw uploaded image bytes before sending to ImageKit.
 * Rejects SVGs, videos, oversized files, and dimensions exceeding limits.
 */
export function validateImageUploadBytes(bytes: Uint8Array): {
  mimeType: AllowedImageMimeType;
  width: number | null;
  height: number | null;
  ext: string;
} {
  if (bytes.byteLength <= 0 || bytes.byteLength > MAX_IMAGEKIT_UPLOAD_BYTES) {
    throw new Error(
      `Image size must be between 1 byte and ${Math.round(MAX_IMAGEKIT_UPLOAD_BYTES / (1024 * 1024))} MB.`,
    );
  }

  const mimeType = detectImageMimeFromBytes(bytes);
  if (!mimeType) {
    throw new Error("Only PNG, JPEG, and WebP images are allowed. SVG and video uploads are blocked.");
  }

  const dims = readImageDimensions(bytes, mimeType);
  if (dims && (dims.width > MAX_IMAGE_DIMENSION_PX || dims.height > MAX_IMAGE_DIMENSION_PX)) {
    throw new Error(
      `Image dimensions (${dims.width}x${dims.height}) exceed the ${MAX_IMAGE_DIMENSION_PX}px limit.`,
    );
  }

  const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
  return {
    mimeType,
    width: dims?.width ?? null,
    height: dims?.height ?? null,
    ext,
  };
}

/**
 * Uploads a validated image buffer directly from the server to ImageKit Upload API.
 * Uses HTTP Basic auth (`privateKey:`) per ImageKit REST API documentation.
 */
export async function uploadImageToImageKit(input: {
  bytes: Uint8Array;
  filename: string;
  folder: string;
  tags?: string[];
  useUniqueFileName?: boolean;
}): Promise<ImageKitUploadResult> {
  const config = getImageKitServerConfig();
  if (!config.hasPrivateKey) {
    throw new Error("ImageKit server credentials are not configured.");
  }

  const validated = validateImageUploadBytes(input.bytes);
  const safeName = sanitizeImageFilename(input.filename, validated.ext);
  const safeFolder =
    input.folder
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9/_-]+/g, "")
      .replace(/\/+/g, "/")
      .replace(/^\/+|\/+$/g, "") || `${config.folderPrefix}/shared/marketing`;

  const form = new FormData();
  const base64 = Buffer.from(input.bytes).toString("base64");
  form.append("file", `data:${validated.mimeType};base64,${base64}`);
  form.append("fileName", safeName);
  form.append("folder", `/${safeFolder}`);
  form.append("useUniqueFileName", input.useUniqueFileName === false ? "false" : "true");
  if (input.tags?.length) {
    form.append("tags", input.tags.slice(0, 10).join(","));
  }

  const authHeader = `Basic ${Buffer.from(`${config.privateKey}:`).toString("base64")}`;

  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: {
      Authorization: authHeader,
    },
    body: form,
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`ImageKit upload failed (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    fileId: string;
    name: string;
    filePath: string;
    url: string;
    width?: number;
    height?: number;
    size?: number;
  };

  return {
    fileId: data.fileId,
    name: data.name,
    filePath: data.filePath,
    url: data.url,
    width: data.width ?? validated.width ?? 0,
    height: data.height ?? validated.height ?? 0,
    size: data.size ?? input.bytes.byteLength,
    mimeType: validated.mimeType,
  };
}
