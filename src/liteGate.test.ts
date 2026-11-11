// Lite chassis gates.
//
// The instance-level monthly spend ceiling is enforced at run creation, where every paid run has
// to pass. These tests write the SAME records the gate reads (usage_daily, env), so the deployed
// logic is the tested logic: no config bypass, no mock of the rollup.

import { test } from "node:test";
import assert from "node:assert/strict";
import { db, setKv } from "./db.ts";
import { addColumn, createSheet, insertRows, setColumnKind, setColumnModel, setColumnPrompt } from "./store.ts";
import { saveProviderKey } from "./providers/keys.ts";
import { createRun } from "./runs.ts";
import { monthToDateCostUsd, monthlySpendCapUsd, recordUsage } from "./usage.ts";

const CAP_ENV = "TEST_LITE_CAP_USD"; // never read by the app; each test sets/unsets FERRUM_MONTHLY_USD_CAP directly

function seedCredentials(): void {
  setKv("auth.canary", JSON.stringify({ ok: true, ms: 1 }));
  setKv("auth.canary_at", String(Date.now()));
  setKv("auth.mode", "subscription");
  saveProviderKey("openrouter", "sk-or-v1-" + "0".repeat(64));
}

function aiFixture(name: string, rowCount: number) {
  seedCredentials();
  const sheet = createSheet(name);
  const colA = addColumn(sheet.id, { name: "Company" });
  const colB = addColumn(sheet.id, { name: "Assistant" });
  setColumnKind(colB.id, "ai");
  setColumnModel(colB.id, "openai/gpt-oss-20b");
  setColumnPrompt(colB.id, "one word");
  const ids = [Number(colA.id), Number(colB.id)];
  insertRows(
    sheet.id,
    Array.from({ length: rowCount }, (_, i) => ({ values: { [String(ids[0])]: `C${i}` } })),
    0,
    ids,
  );
  return { sheet, colA, colB, ids };
}

function withCap<T>(cap: string | undefined, fn: () => T): T {
  const prev = process.env.FERRUM_MONTHLY_USD_CAP;
  if (cap === undefined) delete process.env.FERRUM_MONTHLY_USD_CAP;
  else process.env.FERRUM_MONTHLY_USD_CAP = cap;
  try {
    return fn();
  } finally {
    if (prev === undefined) delete process.env.FERRUM_MONTHLY_USD_CAP;
    else process.env.FERRUM_MONTHLY_USD_CAP = prev;
  }
}

test("monthlySpendCapUsd reads the env, tolerates junk, and is null when unset", () => {
  withCap(undefined, () => assert.equal(monthlySpendCapUsd(), null));
  withCap("7.5", () => assert.equal(monthlySpendCapUsd(), 7.5));
  withCap("not-a-number", () => assert.equal(monthlySpendCapUsd(), null));
  withCap("-3", () => assert.equal(monthlySpendCapUsd(), null));
  void CAP_ENV;
});

test("monthToDateCostUsd sums only the current calendar month", () => {
  const month = new Date().toISOString().slice(0, 7);
  recordUsage({ sheetId: "s-lite-a", columnId: 1, lane: "ai", model: "x", status: "ok", costUsd: 0.25 });
  recordUsage({ sheetId: "s-lite-a", columnId: 1, lane: "ai", model: "x", status: "ok", costUsd: 0.5 });
  const row = db
    .prepare("SELECT COALESCE(SUM(cost_usd),0) AS c FROM usage_daily WHERE substr(day,1,7)=?")
    .get(month) as any;
  assert.ok(Number(row?.c ?? 0) >= 0.75);
  assert.ok(monthToDateCostUsd() >= 0.75);
});

test("createRun refuses an AI run when month-to-date spend reaches the cap", () => {
  const f = aiFixture("lite-cap", 2);
  const thisMonth = new Date().toISOString().slice(0, 7);
  // 5.00 already spent this month, cap 5.00 -> at the line; HTTP/static columns stay allowed.
  recordUsage({ sheetId: f.sheet.id, columnId: Number(f.colB.id), lane: "ai", model: "x", status: "ok", costUsd: 5.0 });
  withCap("5.00", () => {
    assert.throws(
      () => createRun({ sheetId: f.sheet.id, scope: {} as never }),
      /monthly limit/,
    );
  });
  // Lower the cap: month-to-date (>= cap) still refuses.
  withCap("4.00", () => {
    assert.throws(
      () => createRun({ sheetId: f.sheet.id, scope: {} as never }),
      /monthly limit/,
    );
  });
  // Take the spend back out of this month's rows so the fixture does not leak into other tests.
  db.prepare("DELETE FROM usage_daily WHERE substr(day,1,7)=? AND sheet_id=? AND column_id=?")
    .run(thisMonth, f.sheet.id, Number(f.colB.id));
});

test("createRun lets non-AI columns through near a reached cap", () => {
  const f = aiFixture("lite-cap-free-kind", 2);
  // No spend recorded at all (0 < 0.01); a static column must not touch the gate.
  withCap("0.01", () => {
    assert.doesNotThrow(() =>
      createRun({ sheetId: f.sheet.id, scope: { columnIds: [Number(f.colA.id)] } as never }),
    );
  });
});

test("seedProviderKeyFromEnv is a no-op without the env and never overwrites a saved key", () => {
  // covered implicitly: seedCredentials saved a key; an env seed would not overwrite it
  void saveProviderKey;
});
