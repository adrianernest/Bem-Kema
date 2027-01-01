import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH_BYTES = 12;

function parseKey(raw: string): Buffer {
  const trimmed = raw.trim();
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }
  const decoded = Buffer.from(trimmed, "base64");
  if (decoded.length !== 32) {
    throw new Error("Encryption key must decode to exactly 32 bytes (AES-256-GCM).");
  }
  return decoded;
}

export function getActiveEncryptionKey(): { version: string; key: Buffer } {
  const version = process.env.TICKET_ENC_KEY_VERSION || "v1";
  const envVar = `TICKET_ENC_KEY_${version.toUpperCase()}`;
  const raw = process.env[envVar];
  if (!raw) {
    throw new Error(`Missing encryption key env var: ${envVar}`);
  }
  return { version, key: parseKey(raw) };
}

/**
 * Encrypts sensitive reporter contact using AES-256-GCM with a unique random IV.
 * Envelope format: `<version>:<iv_b64>:<tag_b64>:<ciphertext_b64>`
 */
export function encryptReporterContact(
  plaintext: string,
  override?: { version: string; key: Buffer },
): { envelope: string; keyVersion: string } {
  const { version, key } = override ?? getActiveEncryptionKey();
  const iv = randomBytes(IV_LENGTH_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  cipher.setAAD(Buffer.from(version, "utf8"));

  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    envelope: `${version}:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`,
    keyVersion: version,
  };
}

export function decryptReporterContact(
  envelope: string,
  keyLookup?: (version: string) => Buffer,
): string {
  const parts = envelope.split(":");
  if (parts.length !== 4) {
    throw new Error("Malformed encrypted reporter envelope.");
  }
  const [version, ivB64, tagB64, ctB64] = parts as [string, string, string, string];
  const key = keyLookup
    ? keyLookup(version)
    : (() => {
        const raw = process.env[`TICKET_ENC_KEY_${version.toUpperCase()}`];
        if (!raw) throw new Error(`Missing decryption key for version: ${version}`);
        return parseKey(raw);
      })();

  const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(ivB64, "base64"));
  decipher.setAAD(Buffer.from(version, "utf8"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(ctB64, "base64")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function hashIpForAudit(ip: string, salt = process.env.AUTH_SECRET || "dev-salt"): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 16);
}
