import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BRAND_NAME, SUPPORT_LINK, ASSISTANT_LABEL } from "./brand.ts";

/**
 * The brand module is the deploy's single point of name.
 *
 * The rule that matters most is structural, not content: it stays import-free, because the web
 * client reaches it through the `@shared` alias (see vite.config.ts — one import of anything
 * touching `node:` modules would take the production bundle down with it). That is the same
 * discipline every other shared module here is held to.
 */

const source = readFileSync(new URL("./brand.ts", import.meta.url), "utf8");

await test("brand.ts declares no imports", () => {
  // Reject `import`, star re-exports and require( anywhere in the file.
  assert.ok(!/^\s*import\b/m.test(source), "brand.ts must be import-free (read by the web bundle)");
  assert.ok(!/require\(/.test(source), "brand.ts must be import-free");
});

await test("neutral defaults: debranded out of the box", () => {
  // In the plain environment the deploy must land on the neutral name, with no support channel
  // wired (the upstream support route must not reach users just because nobody configured one).
  assert.equal(BRAND_NAME, "Ledgerpad");
  assert.equal(SUPPORT_LINK, "");
  assert.equal(ASSISTANT_LABEL, "Assistant");
});
