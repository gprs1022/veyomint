import {
  createHash,
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

const SCRYPT_KEY_LENGTH = 64;
const SALT_BYTES = 16;

/**
 * Hashes a plaintext password using memory-hard scrypt with a random 16-byte salt.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES).toString("hex");
  const derived = (await scrypt(password, salt, SCRYPT_KEY_LENGTH)) as Buffer;
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

/**
 * Verifies a plaintext password against a stored `scrypt$salt$hash` string in constant time.
 */
export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const [, salt, hexDigest] = parts;
  if (!salt || !hexDigest) {
    return false;
  }

  const expected = Buffer.from(hexDigest, "hex");
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  if (actual.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(actual, expected);
}

/**
 * Generates an opaque URL-safe random token and its SHA-256 hex digest.
 */
export function generateOpaqueToken(bytes = 32): {
  rawToken: string;
  tokenHash: string;
} {
  const rawToken = randomBytes(bytes).toString("base64url");
  const tokenHash = sha256Hex(rawToken);
  return { rawToken, tokenHash };
}

/**
 * Returns a lowercase SHA-256 hex digest for token storage and lookups.
 */
export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/**
 * Verifies an HMAC-SHA256 hex signature in constant time.
 */
export function verifyHmacSha256Hex(
  payload: string,
  secret: string,
  receivedHexSignature: string,
): boolean {
  const expectedHex = createHmac("sha256", secret).update(payload).digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const receivedBuf = Buffer.from(receivedHexSignature, "utf8");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Compares two strings in constant time when lengths match.
 */
export function constantTimeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}
