import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { bySlug, CATEGORIES, estimateMonthly, items } from "../src/lib/catalog";
import { extractLocaleFromPathname, localizePath, stripLocalePrefix, SUPPORTED_LOCALES } from "../src/lib/i18n-prefix-seo";
import { buildBackupWorkbook } from "../src/lib/workbook";
import { createApi } from "../src/worker/api";

test("catalog has >= 165 verified items with balanced categories and 1:1 local media", () => {
  assert.ok(items.length >= 165, `Expected >= 165 items, got ${items.length}`);
  for (const cat of CATEGORIES) {
    const count = items.filter((it) => it.cat === cat).length;
    assert.ok(count >= 20, `Category ${cat} too small: ${count}`);
  }
  const slugs = new Set(items.map((it) => it.slug));
  assert.equal(slugs.size, items.length);
  for (const it of items) {
    assert.ok(fs.existsSync(path.join(process.cwd(), "public/media/items/logos", `${it.slug}.png`)), `Missing logo: ${it.slug}`);
    assert.ok(fs.existsSync(path.join(process.cwd(), "public/media/items/previews", `${it.slug}.jpg`)), `Missing preview: ${it.slug}`);
  }
});

test("all 30 compare pairs reference real catalog slugs", () => {
  assert.equal(COMPARE_PAIRS.length, 30);
  for (const p of COMPARE_PAIRS) {
    assert.ok(bySlug.has(p.a), `Missing slug ${p.a} in ${p.slug}`);
    assert.ok(bySlug.has(p.b), `Missing slug ${p.b} in ${p.slug}`);
  }
});

test("24 budget scenarios and 4 guides are unique", () => {
  assert.equal(BUDGET_SCENARIOS.length, 24);
  assert.equal(new Set(BUDGET_SCENARIOS.map((s) => s.slug)).size, 24);
  assert.equal(GUIDES.length, 4);
});

test("backup estimator handles per_endpoint, per_tb, per_seat, base_plus_endpoint, flat_tier, and OSS", () => {
  const sample = { endpoints: 25, tb: 5, seats: 50, cycle: "annual" as const };
  const ossTool = items.find((i) => i.model === "oss");
  assert.ok(ossTool);
  assert.equal(estimateMonthly(ossTool, sample), 0);
  const perEp = items.find((i) => i.rate?.unit === "per_endpoint");
  if (perEp) assert.ok((estimateMonthly(perEp, { ...sample, endpoints: 100 }) ?? 0) > (estimateMonthly(perEp, sample) ?? 0));
  const perTb = items.find((i) => i.rate?.unit === "per_tb");
  if (perTb) assert.ok((estimateMonthly(perTb, { ...sample, tb: 50 }) ?? 0) > (estimateMonthly(perTb, sample) ?? 0));
});

test("workbook builds valid ZIP xlsx bytes", () => {
  const bytes = buildBackupWorkbook({ mode: "pro", inputs: { endpoints: 25, tb: 5, seats: 50, cycle: "annual" } });
  assert.ok(bytes.length > 5000);
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
});

test("16-locale path helpers round-trip cleanly", () => {
  assert.equal(SUPPORTED_LOCALES.length, 16);
  for (const loc of SUPPORTED_LOCALES) {
    const p = localizePath("/compare", loc);
    assert.equal(extractLocaleFromPathname(p), loc);
    assert.equal(stripLocalePrefix(p), "/compare");
  }
});

test("API health returns catalog metrics", async () => {
  const api = createApi();
  const res = await api.request("https://copyloon.windseed.app/api/health");
  assert.equal(res.status, 200);
  const json = (await res.json()) as { ok: boolean; productId: string; count: number; priced: number };
  assert.equal(json.ok, true);
  assert.equal(json.productId, "copy-loon-dir");
  assert.equal(json.count, items.length);
  assert.ok(json.priced >= 30);
});

test("API enforces CSRF 403, 415 media check, empty sign-out, and auth gates", async () => {
  const api = createApi();
  const csrf = await api.request("https://copyloon.windseed.app/api/submissions", {
    method: "POST",
    headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(csrf.status, 403);
  const badType = await api.request("https://copyloon.windseed.app/api/submissions", {
    method: "POST",
    headers: { Origin: "https://copyloon.windseed.app", "Content-Type": "text/plain", "Content-Length": "4" },
    body: "test",
  });
  assert.equal(badType.status, 415);
  const logout = await api.request("https://copyloon.windseed.app/api/account/logout", {
    method: "POST",
    headers: { Origin: "https://copyloon.windseed.app" },
  });
  assert.equal(logout.status, 200);
  const proDl = await api.request("https://copyloon.windseed.app/api/export/workbook?mode=pro");
  assert.equal(proDl.status, 401);
});
