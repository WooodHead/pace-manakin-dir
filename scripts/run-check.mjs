import assert from "node:assert/strict";
const mode = process.argv[2] || "verify";
const origin = process.env.CHECK_ORIGIN || "https://pacemanakin.windseed.app";
const results = [];
async function check(name, fn) {
  try { await fn(); results.push({ name, ok: true }); console.log(`[PASS] ${name}`); }
  catch (e) { results.push({ name, ok: false, err: String(e) }); console.error(`[FAIL] ${name}: ${e}`); }
}
async function get(path, opts = {}) { return fetch(`${origin}${path}`, { redirect: "manual", ...opts }); }

if (mode === "integration") {
  await check("SM-08 health & catalog parity", async () => {
    const r = await get("/api/health"); assert.equal(r.status, 200);
    const d = await r.json(); assert.equal(d.productId, "pace-manakin-dir");
    assert.equal(d.count, 158); assert.equal(d.priced, 36);
  });
  await check("SM-08 discovery feed active (6 repos)", async () => {
    const r = await get("/api/discovery/items"); assert.equal(r.status, 200);
    const d = await r.json(); assert.equal(d.ok, true); assert.ok(Array.isArray(d.items) && d.items.length >= 6);
  });
  await check("SM-08 sample xlsx export valid ZIP", async () => {
    const r = await get("/api/export/workbook?mode=sample&members=120&locations=1&cycle=annual");
    assert.equal(r.status, 200); const buf = new Uint8Array(await r.arrayBuffer());
    assert.equal(buf[0], 0x50); assert.equal(buf[1], 0x4b);
  });
  await check("SM-08 pro xlsx export gated 401", async () => {
    const r = await get("/api/export/workbook?mode=pro"); assert.equal(r.status, 401);
  });
  await check("SM-08 cross-origin POST rejected 403", async () => {
    const r = await get("/api/metrics", { method: "POST", headers: { Origin: "https://evil.example", "Content-Type": "application/json" }, body: "{}" });
    assert.equal(r.status, 403);
  });
} else {
  const routes200 = [
    "/", "/zh", "/ja", "/ko", "/de", "/fr", "/es", "/pt", "/it", "/nl", "/pl", "/ru", "/tr", "/vi", "/id", "/zh-tw",
    "/compare", "/compare/gymdesk-vs-pushpress", "/compare/truecoach-vs-everfit",
    "/budget", "/budget/baseline-gym-120", "/guides", "/zh/guides",
    "/guides/gym-and-studio-software-pricing-2026",
    "/zh/guides/open-source-gym-workout-and-club-audit-2026",
    "/tools/gymdesk", "/tools/truecoach", "/pricing", "/export", "/submit",
  ];
  for (const p of routes200) await check(`200 ${p}`, async () => { const r = await get(p); assert.equal(r.status, 200); });
  await check("404 custom unknown route", async () => {
    const r = await get("/does-not-exist-404-pm"); assert.equal(r.status, 404);
    const html = await r.text(); assert.ok(html.includes("<main>") && html.includes("PaceManakin"));
  });
}
const failed = results.filter((x) => !x.ok);
console.log(`TOTAL: ${results.length - failed.length}/${results.length} passed`);
if (failed.length > 0) process.exit(1);
