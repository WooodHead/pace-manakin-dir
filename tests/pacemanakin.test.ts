import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { bySlug, estimateMonthly, items, middleRange, pricedItems } from "../src/lib/catalog";
import { buildFitnessWorkbook } from "../src/lib/workbook";
import { createApi } from "../src/worker/api";

describe("PaceManakin catalog and pricing formulas", () => {
  it("loads 158 verified platforms across 5 categories with 36 modeled plans", () => {
    assert.equal(items.length, 158);
    assert.equal(pricedItems.length, 36);
    assert.equal(new Set(items.map((x) => x.cat)).size, 5);
  });

  it("computes per_location pricing (GymMaster)", () => {
    const gm = bySlug.get("gymmaster");
    assert.ok(gm);
    assert.equal(estimateMonthly(gm, { members: 80, locations: 1, cycle: "annual" }), 89);
    assert.equal(estimateMonthly(gm, { members: 300, locations: 3, cycle: "monthly" }), 267);
  });

  it("computes base_plus_location pricing (fitDEGREE)", () => {
    const fd = bySlug.get("fitdegree");
    assert.ok(fd);
    assert.equal(estimateMonthly(fd, { members: 120, locations: 1, cycle: "annual" }), 250);
    assert.equal(estimateMonthly(fd, { members: 450, locations: 3, cycle: "annual" }), 550);
    assert.equal(estimateMonthly(fd, { members: 900, locations: 5, cycle: "monthly" }), 850);
  });

  it("computes flat_tier commercial and freemium pricing across billing cycles", () => {
    const pk = bySlug.get("pike13");
    assert.ok(pk);
    assert.equal(estimateMonthly(pk, { members: 120, locations: 1, cycle: "annual" }), 139);
    assert.equal(estimateMonthly(pk, { members: 120, locations: 1, cycle: "monthly" }), 159);
    const ev = bySlug.get("everfit");
    assert.ok(ev);
    assert.equal(estimateMonthly(ev, { members: 5, locations: 1, cycle: "annual" }), 16);
    assert.equal(estimateMonthly(ev, { members: 5, locations: 1, cycle: "monthly" }), 19);
    const sp = bySlug.get("sparkmembership");
    assert.ok(sp);
    assert.equal(estimateMonthly(sp, { members: 300, locations: 1, cycle: "annual" }), 199);
  });

  it("models 14 clean-SPDX active open-source repos at $0", () => {
    const oss = items.filter((x) => x.model === "oss");
    assert.equal(oss.length, 14);
    for (const r of oss) {
      assert.equal(estimateMonthly(r, { members: 500, locations: 4, cycle: "annual" }), 0);
      assert.ok(r.oss && r.oss.license && r.oss.license !== "NOASSERTION" && !r.oss.archived);
    }
  });

  it("computes non-empty middle 60% monthly range across 22 paid rate cards", () => {
    const rng = middleRange({ members: 120, locations: 1, cycle: "annual" });
    assert.equal(rng.sampleCount, 22);
    assert.ok(rng.low > 0 && rng.high >= rng.low);
  });

  it("validates 30 compare pairs, 24 budget scenarios, and 4 guides", () => {
    assert.equal(COMPARE_PAIRS.length, 30);
    assert.equal(BUDGET_SCENARIOS.length, 24);
    assert.equal(GUIDES.length, 4);
    for (const p of COMPARE_PAIRS) {
      const parts = p.slug.split("-vs-");
      assert.equal(parts.length, 2, `bad pair slug: ${p.slug}`);
      assert.ok(bySlug.has(parts[0]) && bySlug.has(parts[1]), `missing slug in ${p.slug}`);
    }
  });

  it("builds valid Pro and Sample Excel workbook ZIP bytes", () => {
    const pro = buildFitnessWorkbook({ mode: "pro", inputs: { members: 120, locations: 1, cycle: "annual" } });
    const sample = buildFitnessWorkbook({ mode: "sample", inputs: { members: 120, locations: 1, cycle: "monthly" } });
    assert.equal(pro[0], 0x50); assert.equal(pro[1], 0x4b);
    assert.ok(pro.length > sample.length);
  });

  it("serves health, blocks cross-origin POST, gates pro export, and allows empty logout", async () => {
    const api = createApi();
    const health = await api.request("https://pacemanakin.windseed.app/api/health");
    assert.equal(health.status, 200);
    const body = (await health.json()) as { ok: boolean; productId: string; count: number; priced: number };
    assert.equal(body.ok, true);
    assert.equal(body.productId, "pace-manakin-dir");
    assert.equal(body.count, 158);
    assert.equal(body.priced, 36);

    const xorig = await api.request("https://pacemanakin.windseed.app/api/submissions", {
      method: "POST", headers: { Origin: "https://evil.example", "Content-Type": "application/json" }, body: "{}",
    });
    assert.equal(xorig.status, 403);
    const proDl = await api.request("https://pacemanakin.windseed.app/api/export/workbook?mode=pro");
    assert.equal(proDl.status, 401);
    const emptyOut = await api.request("https://pacemanakin.windseed.app/api/account/logout", {
      method: "POST", headers: { Origin: "https://pacemanakin.windseed.app" },
    });
    assert.notEqual(emptyOut.status, 415);
  });
});
