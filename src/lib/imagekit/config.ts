/**
 * Centralized ImageKit configuration reader.
 *
 * Security invariant:
 * - Only NEXT_PUBLIC_* variables are read in client-safe helpers.
 * - IMAGEKIT_PRIVATE_KEY is strictly accessed via `getImageKitServerConfig()`,
 *   which throws if accidentally imported/called in a browser context.
 */

export interface ImageKitPublicConfig {
  enabled: boolean;
  urlEndpoint: string;
  publicKey: string;
  hostname: string | null;
  folderPrefix: string;
}

export interface ImageKitServerConfig extends ImageKitPublicConfig {
  privateKey: string;
  hasPrivateKey: boolean;
}

const DEFAULT_FOLDER_PREFIX = "veyomint";

function normalizeEndpoint(raw: string | undefined): string {
  if (!raw) return "";
  return raw.trim().replace(/\/+$/, "");
}

function parseHostname(endpoint: string): string | null {
  if (!endpoint) return null;
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.hostname.toLowerCase();
  } catch {
    return null;
  }
}

function parseBooleanFlag(raw: string | undefined): boolean {
  if (!raw) return false;
  const normalized = raw.trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}

/**
 * Safe to call in both Server and Client Components.
 */
export function getImageKitPublicConfig(): ImageKitPublicConfig {
  const urlEndpoint = normalizeEndpoint(process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT);
  const publicKey = (process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY ?? "").trim();
  const hostname = parseHostname(urlEndpoint);
  const flagEnabled = parseBooleanFlag(process.env.NEXT_PUBLIC_IMAGEKIT_ENABLED);
  const folderPrefix =
    (process.env.NEXT_PUBLIC_IMAGEKIT_FOLDER_PREFIX ?? DEFAULT_FOLDER_PREFIX)
      .trim()
      .replace(/^\/+|\/+$/g, "") || DEFAULT_FOLDER_PREFIX;

  return {
    enabled: flagEnabled && Boolean(hostname),
    urlEndpoint,
    publicKey,
    hostname,
    folderPrefix,
  };
}

/**
 * Strictly server-only configuration accessor.
 * Never call from a Client Component.
 */
export function getImageKitServerConfig(): ImageKitServerConfig {
  if (typeof window !== "undefined") {
    throw new Error("getImageKitServerConfig() cannot be called in a browser context.");
  }
  const base = getImageKitPublicConfig();
  const privateKey = (process.env.IMAGEKIT_PRIVATE_KEY ?? "").trim();

  return {
    ...base,
    privateKey,
    hasPrivateKey: Boolean(privateKey && base.publicKey && base.hostname),
  };
}

/**
 * Quick predicate for checking whether remote ImageKit delivery is active.
 */
export function isImageKitDeliveryEnabled(): boolean {
  return getImageKitPublicConfig().enabled;
}
