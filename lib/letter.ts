// Letter <-> URL-fragment payload codec. Runs in browsers and in Node (tests).
//
// PERMANENT FORMAT — printed QR codes live forever, so never change these layouts, only add new kinds/versions:
//   payload  = base64url( kind:u8 || body )
//   kind 1   = plain:     body = deflateRaw(json)
//   kind 2   = encrypted: body = salt[16] || iv[12] || AES-GCM(key, iv, aad = [kind], deflateRaw(json))
//              key = PBKDF2-SHA256(passphrase, salt, 600000 iterations), 256-bit
//   json     = [1, bg, theme, font, text, sig]   (version 1)

export type Letter = { bg: number; theme: number; font: number; text: string; sig: string };
export type DecodeError = "damaged" | "too-new" | "needs-passphrase" | "wrong-passphrase";
export type DecodeResult = { ok: true; letter: Letter } | { ok: false; error: DecodeError };

const KIND_PLAIN = 1;
const KIND_ENCRYPTED = 2;
const JSON_VERSION = 1;
const PBKDF2_ITERATIONS = 600_000;
/** Bytes an encrypted payload adds over the plain one (salt + iv + GCM tag), for size estimates without running PBKDF2. */
export const ENCRYPTION_OVERHEAD = 16 + 12 + 16;

export const MAX_PAYLOAD_CHARS = 4000; // a QR code tops out at 2953 bytes, so anything longer is not ours
export const MAX_INFLATED_BYTES = 16384;
export const MAX_TEXT_CHARS = 8000;
export const MAX_SIG_CHARS = 200;
const RANGES = { bg: 12, theme: 6, font: 6 } as const;

class TooNew extends Error {}

export function sanitize(s: string): string {
  return s
    .replace(/\r\n?/g, "\n")
    .replace(/[\u202A-\u202E\u2066-\u2069]/g, "") // bidi overrides/isolates can disguise text
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F]/g, "") // control chars except \n
    .replace(/(\p{M}{4})\p{M}+/gu, "$1"); // "zalgo": cap stacked combining marks
}

// --- bytes helpers ---

function toB64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(s) || s.length % 4 === 1) return null;
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// Reads chunk by chunk and stops past the cap, so a tiny "zip bomb" payload can't eat memory.
async function inflateCapped(bytes: Uint8Array): Promise<Uint8Array | null> {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > MAX_INFLATED_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null; // corrupt or truncated deflate data
  }
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.length;
  }
  return out;
}

async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

// --- letter <-> json ---

function parseLetter(bytes: Uint8Array): Letter | null {
  let a: unknown;
  try {
    a = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return null;
  }
  if (!Array.isArray(a) || !Number.isInteger(a[0])) return null;
  if (a[0] > JSON_VERSION) throw new TooNew();
  // Version 1. Future versions add a branch here; never remove one.
  if (a[0] !== 1 || a.length !== 6) return null;
  const [, bg, theme, font, text, sig] = a;
  const inRange = (v: unknown, max: number) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= max;
  if (!inRange(bg, RANGES.bg) || !inRange(theme, RANGES.theme) || !inRange(font, RANGES.font)) return null;
  if (typeof text !== "string" || typeof sig !== "string") return null;
  if (text.length > MAX_TEXT_CHARS || sig.length > MAX_SIG_CHARS) return null;
  return { bg, theme, font, text: sanitize(text), sig: sanitize(sig) };
}

// --- public API ---

export async function encodeLetter(l: Letter, passphrase?: string): Promise<string> {
  const json = JSON.stringify([JSON_VERSION, l.bg, l.theme, l.font, sanitize(l.text), sanitize(l.sig)]);
  const packed = await deflate(new TextEncoder().encode(json));
  if (!passphrase) return toB64url(new Uint8Array([KIND_PLAIN, ...packed]));

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const aad = new Uint8Array([KIND_ENCRYPTED]);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad }, key, packed as BufferSource));
  return toB64url(new Uint8Array([KIND_ENCRYPTED, ...salt, ...iv, ...sealed]));
}

export function isEncrypted(payload: string): boolean {
  return fromB64url(payload.slice(0, 4))?.[0] === KIND_ENCRYPTED;
}

export async function decodeLetter(payload: string, passphrase?: string): Promise<DecodeResult> {
  const fail = (error: DecodeError): DecodeResult => ({ ok: false, error });
  if (payload.length > MAX_PAYLOAD_CHARS) return fail("damaged");
  const bytes = fromB64url(payload);
  if (!bytes || bytes.length < 2) return fail("damaged");

  let packed: Uint8Array;
  const kind = bytes[0];
  if (kind === KIND_PLAIN) {
    packed = bytes.subarray(1);
  } else if (kind === KIND_ENCRYPTED) {
    if (bytes.length < 1 + 16 + 12 + 16 + 1) return fail("damaged");
    if (!passphrase) return fail("needs-passphrase");
    const salt = bytes.subarray(1, 17);
    const iv = bytes.subarray(17, 29);
    try {
      const key = await deriveKey(passphrase, salt);
      const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: iv as BufferSource, additionalData: new Uint8Array([KIND_ENCRYPTED]) },
        key,
        bytes.subarray(29) as BufferSource,
      );
      packed = new Uint8Array(plain);
    } catch {
      return fail("wrong-passphrase"); // GCM can't tell a wrong key from a corrupted payload
    }
  } else if (kind > KIND_ENCRYPTED) {
    return fail("too-new");
  } else {
    return fail("damaged");
  }

  const json = await inflateCapped(packed);
  if (!json) return fail("damaged");
  try {
    const letter = parseLetter(json);
    return letter ? { ok: true, letter } : fail("damaged");
  } catch (e) {
    if (e instanceof TooNew) return fail("too-new");
    throw e;
  }
}
