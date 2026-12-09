import { test } from "node:test";
import assert from "node:assert/strict";
import { BACKGROUNDS, FONTS, THEMES } from "./presets.ts";

const ids = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1));

test("preset IDs match the permanent ranges the codec accepts", () => {
  assert.deepEqual(Object.keys(BACKGROUNDS), ids(12));
  assert.deepEqual(Object.keys(THEMES), ids(6));
  assert.deepEqual(Object.keys(FONTS), ids(6));
});
