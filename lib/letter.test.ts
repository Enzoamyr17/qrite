import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeLetter, encodeLetter, ENCRYPTION_OVERHEAD, isEncrypted, sanitize, type Letter } from "./letter.ts";

const letter: Letter = { bg: 10, theme: 4, font: 1, text: "Dear Maya,\nthank you 💛 für alles", sig: "your friend" };

// Build raw envelopes to test what a hostile or future encoder could produce.
async function deflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(out).arrayBuffer());
}
async function envelope(kind: number, json: unknown): Promise<string> {
  const body = await deflateRaw(new TextEncoder().encode(JSON.stringify(json)));
  return Buffer.from([kind, ...body]).toString("base64url");
}

test("round trip plain", async () => {
  const p = await encodeLetter(letter);
  assert.equal(isEncrypted(p), false);
  assert.deepEqual(await decodeLetter(p), { ok: true, letter });
});

test("round trip encrypted", async () => {
  const p = await encodeLetter(letter, "red fox blue sky");
  assert.equal(isEncrypted(p), true);
  assert.deepEqual(await decodeLetter(p), { ok: false, error: "needs-passphrase" });
  assert.deepEqual(await decodeLetter(p, "wrong"), { ok: false, error: "wrong-passphrase" });
  assert.deepEqual(await decodeLetter(p, "red fox blue sky"), { ok: true, letter });
});

test("decode rejects truncated payloads", async () => {
  const p = await encodeLetter(letter);
  assert.deepEqual(await decodeLetter(p.slice(0, p.length / 2)), { ok: false, error: "damaged" });
  assert.deepEqual(await decodeLetter("!!!"), { ok: false, error: "damaged" });
  assert.deepEqual(await decodeLetter(""), { ok: false, error: "damaged" });
  assert.deepEqual(await decodeLetter("A".repeat(4001)), { ok: false, error: "damaged" });
});

test("too-new", async () => {
  assert.deepEqual(await decodeLetter(await envelope(3, [1, 1, 1, 1, "x", ""])), { ok: false, error: "too-new" });
  assert.deepEqual(await decodeLetter(await envelope(1, [2, 1, 1, 1, "x", ""])), { ok: false, error: "too-new" });
});

test("inflation cap", async () => {
  const bomb = await envelope(1, [1, 1, 1, 1, " ".repeat(20000), ""]);
  assert.ok(bomb.length < 4000, "bomb must be small on the wire");
  assert.deepEqual(await decodeLetter(bomb), { ok: false, error: "damaged" });
});

test("validation", async () => {
  const bad = [
    [1, 0, 1, 1, "x", ""],
    [1, 13, 1, 1, "x", ""],
    [1, 1, 7, 1, "x", ""],
    [1, 1, 1, 1.5, "x", ""],
    [1, 1, 1, 1, 42, ""],
    [1, 1, 1, 1, "x", "s".repeat(201)],
    [1, 1, 1, 1, "x"],
    { bg: 1 },
    "hello",
  ];
  for (const json of bad) {
    assert.deepEqual(await decodeLetter(await envelope(1, json)), { ok: false, error: "damaged" }, JSON.stringify(json));
  }
});

test("sanitize", () => {
  assert.equal(sanitize("a\u202Eb\u2066c"), "abc");
  assert.equal(sanitize("line1\nline2"), "line1\nline2");
  assert.equal(sanitize("a\u0007b\r\nc"), "ab\nc");
  assert.equal(sanitize("e" + "\u0301".repeat(30)), "e" + "\u0301".repeat(4));
});

test("decoded text is sanitized", async () => {
  const p = await envelope(1, [1, 1, 1, 1, "evil\u202Etxt", "sig\u2066"]);
  assert.deepEqual(await decodeLetter(p), { ok: true, letter: { bg: 1, theme: 1, font: 1, text: "eviltxt", sig: "sig" } });
});

test("ENCRYPTION_OVERHEAD matches the real encoder", async () => {
  const bytes = (p: string) => Buffer.from(p, "base64url").length;
  assert.equal(bytes(await encodeLetter(letter, "x")) - bytes(await encodeLetter(letter)), ENCRYPTION_OVERHEAD);
});
