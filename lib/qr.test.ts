import { test } from "node:test";
import assert from "node:assert/strict";
import { fitQr, letterUrl, MAX_QR_VERSION } from "./qr.ts";
import { encodeLetter } from "./letter.ts";

const origin = "https://qrite-letter.netlify.app";

test("letterUrl", () => {
  assert.equal(letterUrl(origin, "AQID"), `${origin}/v#AQID`);
});

test("short url gets the strongest error correction", () => {
  assert.equal(fitQr(letterUrl(origin, "AQID"))?.level, "H");
});

test("long url falls back to L within the version cap", () => {
  const fit = fitQr("https://x.io/v#" + "a".repeat(1185)); // 1200 bytes
  assert.equal(fit?.level, "L");
  assert.ok(fit!.version <= MAX_QR_VERSION);
});

test("too long for a 6 cm print is rejected", () => {
  assert.equal(fitQr("https://x.io/v#" + "a".repeat(1285)), null); // 1300 bytes
});

test("limit is measured in bytes, not characters", async () => {
  // Same character count: 600 random ASCII letters fit, 600 scattered CJK characters (3 UTF-8 bytes each) don't.
  let seed = 42;
  const rand = (n: number) => (seed = (seed * 1103515245 + 12345) % 2 ** 31) % n;
  const ascii = Array.from({ length: 600 }, () => String.fromCharCode(97 + rand(26))).join("");
  const cjk = Array.from({ length: 600 }, () => String.fromCodePoint(0x4e00 + rand(20000))).join("");
  const url = async (text: string) => letterUrl(origin, await encodeLetter({ bg: 1, theme: 1, font: 1, text, sig: "" }));
  assert.notEqual(fitQr(await url(ascii)), null);
  assert.equal(fitQr(await url(cjk)), null);
});
