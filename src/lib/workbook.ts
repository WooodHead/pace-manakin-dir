import { CATEGORIES, items, type EstimateInputs, type FitnessTool } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";
const s = (v: string, st?: number): Cell => ({ v, s: st });
const n = (v: number, st?: number): Cell => ({ v, s: st });
const f = (fm: string, st?: number): Cell => ({ f: fm, s: st });
function rowFormula(t: FitnessTool, row: number): string | null {
  if (t.model === "oss") return "0";
  const r = t.rate; if (!r) return null;
  if (r.unit === "per_location") return `IF(Inputs!$B$5="annual",D${row}*MAX(1,Inputs!$B$4),E${row}*MAX(1,Inputs!$B$4))`;
  if (r.unit === "base_plus_location") return `IF(Inputs!$B$5="annual",F${row}+D${row}*MAX(0,Inputs!$B$4-H${row}),G${row}+E${row}*MAX(0,Inputs!$B$4-H${row}))`;
  return `IF(Inputs!$B$5="annual",D${row},E${row})`;
}
export function buildFitnessWorkbook(opts: { mode: "sample" | "pro"; inputs: EstimateInputs }): Uint8Array {
  const { mode, inputs } = opts;
  const priced = items.filter((it) => it.rate !== null);
  const oss = items.filter((it) => it.model === "oss");
  const modelRows = mode === "pro" ? [...priced, ...oss] : priced.slice(0, 12);
  const inputsSheet: Sheet = {
    name: "Inputs", widths: [30, 20, 66],
    rows: [
      [s("PaceManakin 2026 Gym, Studio & Personal Training Software Cost Model", 1), s("", 1), s("", 1)],
      [s("Parameter", 2), s("Value", 2), s("Notes", 2)],
      [s("Active members / clients"), n(inputs.members), s("Reference roster size for tier planning")],
      [s("Locations / sites"), n(inputs.locations), s("Number of gyms, studios, or dojo facilities")],
      [s("Billing cycle"), s(inputs.cycle), s("Enter annual or monthly")],
      [s("Modeled rows"), n(modelRows.length), s("Verified USD rate cards plus clean-SPDX OSS in Pro mode")],
      [s("Lowest monthly estimate"), f(`MIN('Model'!I3:I${modelRows.length + 2})`, 3), s("USD per month (includes $0 OSS if Pro)")],
      [s("Highest monthly estimate"), f(`MAX('Model'!I3:I${modelRows.length + 2})`, 3), s("USD per month")],
      [s("Notice"), s("Informational only"), s("Not medical advice, clinical rehabilitation guidance, supplement/drug dosing, injury-liability certification, or PCI-DSS sign-off.")],
    ],
  };
  const mRows: Cell[][] = [
    [s("Platform Monthly Total Estimate (Per-Location, Base+Location & Flat Tier)", 1), s("", 1), s("", 1), s("", 1), s("", 1), s("", 1), s("", 1), s("", 1), s("", 1)],
    [s("Platform", 2), s("Category", 2), s("Unit", 2), s("Annual Rate", 2), s("Monthly Rate", 2), s("Base Ann.", 2), s("Base Mo.", 2), s("Incl. Sites", 2), s("Est. / mo", 2)],
  ];
  modelRows.forEach((it, idx) => {
    const row = idx + 3; const fm = rowFormula(it, row);
    mRows.push([s(it.name), s(it.cat), s(it.rate ? it.rate.unit : "oss"), n(it.rate ? it.rate.annualMonthly : 0, 3), n(it.rate ? it.rate.monthlyRate : 0, 3), n(it.rate?.baseFeeAnnual ?? 0, 3), n(it.rate?.baseFeeMonthly ?? 0, 3), n(it.rate?.includedLocations ?? 0), fm ? f(fm, 3) : n(0, 3)]);
  });
  const modelSheet: Sheet = { name: "Model", widths: [24, 20, 18, 13, 13, 11, 11, 11, 15], rows: mRows };
  const cRows: Cell[][] = [[s("Complete Verified Directory Catalog", 1), s("", 1), s("", 1), s("", 1), s("", 1)], [s("Platform", 2), s("Category", 2), s("Model", 2), s("Official URL", 2), s("Notes", 2)]];
  for (const it of items) cRows.push([s(it.name), s(it.cat), s(it.model), s(it.url), s(it.rate ? it.rate.note : it.oss ? `${it.oss.repo} (${it.oss.license}, ${it.oss.stars} stars)` : "Custom sales quote")]);
  const catalogSheet: Sheet = { name: "Catalog", widths: [24, 20, 14, 36, 66], rows: cRows };
  const oRows: Cell[][] = [[s("Clean-SPDX Open-Source Gym, Workout, Booking & Club Repositories", 1), s("", 1), s("", 1), s("", 1), s("", 1)], [s("Repository", 2), s("SPDX", 2), s("Stars", 2), s("Last Push", 2), s("Archived", 2)]];
  for (const it of oss) { if (!it.oss) continue; oRows.push([s(it.oss.repo), s(it.oss.license), n(it.oss.stars), s(it.oss.pushedAt), s(it.oss.archived ? "YES" : "NO")]); }
  oRows.push([s("Total Stars", 2), s("", 2), f(`SUM(C3:C${oRows.length})`), s("", 2), s("", 2)]);
  const ossSheet: Sheet = { name: "OSS", widths: [38, 14, 12, 14, 10], rows: oRows };
  const sRows: Cell[][] = [[s("Category Breakdown Summary", 1), s("", 1), s("", 1), s("", 1)], [s("Category", 2), s("Total Listed", 2), s("Modeled USD", 2), s("OSS ($0)", 2)]];
  for (const cat of CATEGORIES) {
    sRows.push([s(cat), f(`COUNTIF('Catalog'!B3:B${items.length + 2},"${cat}")`), f(`COUNTIFS('Catalog'!B3:B${items.length + 2},"${cat}",'Catalog'!C3:C${items.length + 2},"commercial")+COUNTIFS('Catalog'!B3:B${items.length + 2},"${cat}",'Catalog'!C3:C${items.length + 2},"freemium")`), f(`COUNTIFS('Catalog'!B3:B${items.length + 2},"${cat}",'Catalog'!C3:C${items.length + 2},"oss")`)]);
  }
  sRows.push([s("Total", 2), f(`SUM(B3:B${2 + CATEGORIES.length})`), f(`SUM(C3:C${2 + CATEGORIES.length})`), f(`SUM(D3:D${2 + CATEGORIES.length})`)]);
  return buildXlsxBytes([inputsSheet, modelSheet, catalogSheet, ossSheet, { name: "Summary", widths: [24, 15, 15, 12], rows: sRows }]);
}
