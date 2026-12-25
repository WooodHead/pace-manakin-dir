import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, estimateMonthly, formatMoney, items, logoPath, middleRange, previewPath, type BillingCycle, type CategoryId, type PricingModel } from "../lib/catalog";
import { DEFAULT_LOCATIONS, DEFAULT_MEMBERS } from "../lib/constants";
import { fmt } from "../lib/i18n";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { catLabel, modelLabel, unitLabel } from "../lib/labels";

interface DiscoveredItem { slug: string; name: string; website: string; githubUrl: string; description: string; topic: string; stars: number; license: string; sourceUpdatedAt: string; }

export function DirectoryView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  const [members, setMembers] = useState(DEFAULT_MEMBERS);
  const [locations, setLocations] = useState(DEFAULT_LOCATIONS);
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [modelFilter, setModelFilter] = useState<PricingModel | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"rec" | "low" | "high" | "name">("rec");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [limit, setLimit] = useState(20);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredItem[]>([]);
  const [presetMsg, setPresetMsg] = useState("");

  useEffect(() => {
    fetch("/api/discovery/items").then((r) => (r.ok ? r.json() : null)).then((raw) => {
      const d = raw as { ok?: boolean; items?: DiscoveredItem[] } | null;
      if (d?.ok && Array.isArray(d.items)) setDiscovered(d.items.slice(0, 6));
    }).catch(() => {});
  }, []);

  const inputs = useMemo(() => ({ members, locations, cycle }), [members, locations, cycle]);
  const range = useMemo(() => middleRange(inputs), [inputs]);
  const catCounts = useMemo(() => { const map: Record<string, number> = { all: items.length }; for (const c of CATEGORIES) map[c] = 0; for (const it of items) map[it.cat] = (map[it.cat] || 0) + 1; return map; }, []);
  const ossCount = useMemo(() => items.filter((it) => it.model === "oss").length, []);
  const rateCount = useMemo(() => items.filter((it) => it.rate !== null).length, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((it) => {
      if (cat !== "all" && it.cat !== cat) return false;
      if (modelFilter !== "all" && it.model !== modelFilter) return false;
      if (q && !`${it.name} ${it.desc} ${it.cat} ${it.oss?.license || ""} ${it.rate?.note || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      const ea = estimateMonthly(a, inputs); const eb = estimateMonthly(b, inputs);
      if (sort === "low") return (ea ?? 1e9) - (eb ?? 1e9) || a.name.localeCompare(b.name);
      if (sort === "high") return (eb ?? -1) - (ea ?? -1) || a.name.localeCompare(b.name);
      const rank = (x: typeof a) => (x.model === "commercial" ? 0 : x.model === "freemium" ? 1 : x.model === "oss" ? 2 : 3);
      return rank(a) - rank(b) || (b.oss?.stars || 0) - (a.oss?.stars || 0) || a.name.localeCompare(b.name);
    });
  }, [cat, modelFilter, query, sort, inputs]);

  const visible = filtered.slice(0, limit);
  const toggleCompare = (slug: string) => setCompareSlugs((p) => p.includes(slug) ? p.filter((x) => x !== slug) : p.length >= 2 ? [p[1], slug] : [...p, slug]);
  const savePreset = async () => {
    setPresetMsg("");
    try {
      const r = await fetch("/api/presets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label: `${members} members · ${locations} loc (${cycle})`, members, locations, cycle }) });
      if (r.status === 401) { setPresetMsg(m.signInRequiredPreset); return; }
      setPresetMsg(r.ok ? m.ctaSavedPreset : m.buyCheckoutErr);
    } catch { setPresetMsg(m.buyCheckoutErr); }
  };
  const priceDisplay = (it: typeof items[number]) => {
    const est = estimateMonthly(it, inputs);
    return est === null ? m.modelQuote : est === 0 ? m.freeLabel : `${formatMoney(est)}${m.perMoSuffix}`;
  };

  return (
    <main className="pm-main">
      <section className="pm-hero-split">
        <div className="pm-hero-left">
          <span className="pm-eyebrow">{fmt(m.badgeCount, { count: items.length })}</span>
          <h1>{m.heroTitle}</h1>
          <p>{m.heroSubtitle}</p>
          <div className="pm-hero-stats">
            <div><div className="pm-hero-stat-val">{items.length}</div><div className="pm-hero-stat-lbl">{m.colPlatform}</div></div>
            <div><div className="pm-hero-stat-val">{rateCount}</div><div className="pm-hero-stat-lbl">{m.filterVerifiedUsd}</div></div>
            <div><div className="pm-hero-stat-val">{ossCount}</div><div className="pm-hero-stat-lbl">{m.filterOss}</div></div>
          </div>
        </div>
        <aside className="pm-est-card" aria-label="Studio Cost Estimator">
          <h2>{m.estCardTitle}</h2>
          <div className="pm-est-row">
            <div className="pm-field"><label htmlFor="pm-members">{m.membersLabel}</label><input id="pm-members" type="number" min={1} max={50000} value={members} onChange={(e) => setMembers(Math.max(1, Number(e.target.value) || DEFAULT_MEMBERS))} /></div>
            <div className="pm-field"><label htmlFor="pm-locations">{m.locationsLabel}</label><input id="pm-locations" type="number" min={1} max={500} value={locations} onChange={(e) => setLocations(Math.max(1, Number(e.target.value) || 1))} /></div>
          </div>
          <div className="pm-field"><label htmlFor="pm-cycle">{m.cycleLabel}</label><select id="pm-cycle" value={cycle} onChange={(e) => setCycle(e.target.value as BillingCycle)}><option value="annual">{m.cycleAnnual}</option><option value="monthly">{m.cycleMonthly}</option></select></div>
          <div className="pm-est-result">
            <span className="pm-est-lbl">{m.estLabel} ({fmt(m.estRangeNote, { n: range.sampleCount })})</span>
            <span className="pm-est-val">{formatMoney(range.low)} – {formatMoney(range.high)}{m.perMoSuffix}</span>
          </div>
          <div className="pm-est-ctas">
            <a className="pm-btn pm-btn-forest" href={localizePath(`/export?members=${members}&locations=${locations}&cycle=${cycle}`, locale)}>{m.ctaWorkbook}</a>
            <button type="button" className="pm-btn pm-btn-outline" onClick={savePreset}>{m.ctaSavePreset}</button>
          </div>
          {presetMsg && <p style={{ margin: 0, fontSize: 13, color: "var(--pm-forest)" }}>{presetMsg}</p>}
        </aside>
      </section>

      <section className="pm-catalog-layout">
        <aside className="pm-sidebar" aria-label="Filters">
          <div className="pm-field">
            <label htmlFor="pm-search">{m.searchLabel}</label>
            <input id="pm-search" type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(20); }} placeholder={m.searchPlaceholder} />
          </div>
          <div>
            <div className="pm-side-title">{m.colCategory}</div>
            <div className="pm-cat-list">
              <button type="button" className={`pm-cat-btn ${cat === "all" ? "is-active" : ""}`} onClick={() => { setCat("all"); setLimit(20); }}><span>{m.catAll}</span><span className="pm-cat-cnt">{catCounts.all}</span></button>
              {CATEGORIES.map((c) => <button key={c} type="button" className={`pm-cat-btn ${cat === c ? "is-active" : ""}`} onClick={() => { setCat(c); setLimit(20); }}><span>{catLabel(c, m)}</span><span className="pm-cat-cnt">{catCounts[c] || 0}</span></button>)}
            </div>
          </div>
          <div className="pm-field">
            <label htmlFor="pm-model">{m.colModel}</label>
            <select id="pm-model" value={modelFilter} onChange={(e) => { setModelFilter(e.target.value as PricingModel | "all"); setLimit(20); }}>
              <option value="all">{m.filterAllPricing}</option><option value="commercial">{m.filterVerifiedUsd}</option><option value="freemium">{m.filterFreemium}</option><option value="oss">{m.filterOss}</option><option value="quote">{m.filterQuote}</option>
            </select>
          </div>
          <div className="pm-field">
            <label htmlFor="pm-sort">{m.sortLabel}</label>
            <select id="pm-sort" value={sort} onChange={(e) => setSort(e.target.value as "rec" | "low" | "high" | "name")}>
              <option value="rec">{m.sortRecommended}</option><option value="low">{m.sortLowest}</option><option value="high">{m.sortHighest}</option><option value="name">{m.sortName}</option>
            </select>
          </div>
        </aside>

        <div className="pm-results-col">
          <div className="pm-toolbar">
            <span className="pm-results-meta">{fmt(m.showingCount, { shown: visible.length, total: filtered.length })}</span>
            <div className="pm-view-toggle" role="group" aria-label="View mode">
              <button type="button" className={view === "grid" ? "is-active" : ""} onClick={() => setView("grid")}>{m.viewGrid}</button>
              <button type="button" className={view === "table" ? "is-active" : ""} onClick={() => setView("table")}>{m.viewTable}</button>
            </div>
          </div>

          {view === "grid" ? (
            <div className="pm-card-grid">
              {visible.map((it) => (
                <article key={it.slug} className="pm-card">
                  <a href={localizePath(`/tools/${it.slug}`, locale)}><img className="pm-card-thumb" src={previewPath(it.slug)} alt={`${it.name} homepage preview`} width={480} height={300} loading="lazy" /></a>
                  <div className="pm-card-body">
                    <div className="pm-card-head">
                      <img className="pm-logo" src={logoPath(it.slug)} alt={`${it.name} logo`} width={30} height={30} loading="lazy" />
                      <a className="pm-card-name" href={localizePath(`/tools/${it.slug}`, locale)}>{it.name}</a>
                    </div>
                    <div className="pm-badges">
                      <span className="pm-badge">{catLabel(it.cat, m)}</span>
                      <span className={`pm-badge ${it.model === "commercial" ? "pm-badge-commercial" : it.model === "freemium" ? "pm-badge-freemium" : it.model === "oss" ? "pm-badge-oss" : ""}`}>{modelLabel(it.model, m)}</span>
                    </div>
                    <p className="pm-card-desc">{it.rate?.note || it.desc}</p>
                    <div className="pm-card-foot">
                      <div><div className="pm-price-val">{priceDisplay(it)}</div><div className="pm-price-unit">{unitLabel(it.rate, it.model, m)}</div></div>
                      <button type="button" className="pm-btn pm-btn-outline" style={{ padding: "5px 11px", fontSize: 12.5 }} onClick={() => toggleCompare(it.slug)}>{compareSlugs.includes(it.slug) ? "✓ " : ""}{m.btnCompare}</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="pm-table-wrap">
              <table className="pm-table">
                <thead><tr><th>{m.colPlatform}</th><th>{m.colCategory}</th><th>{m.colModel}</th><th>{m.colUnit}</th><th>{m.colEstMo}</th><th>{m.colAction}</th></tr></thead>
                <tbody>
                  {visible.map((it) => (
                    <tr key={it.slug}>
                      <td><div className="pm-name-cell"><img className="pm-logo" src={logoPath(it.slug)} alt={`${it.name} logo`} width={28} height={28} loading="lazy" /><a href={localizePath(`/tools/${it.slug}`, locale)} style={{ textDecoration: "none", fontWeight: 600 }}>{it.name}</a></div></td>
                      <td><span className="pm-badge">{catLabel(it.cat, m)}</span></td>
                      <td><span className={`pm-badge ${it.model === "commercial" ? "pm-badge-commercial" : it.model === "freemium" ? "pm-badge-freemium" : it.model === "oss" ? "pm-badge-oss" : ""}`}>{modelLabel(it.model, m)}</span></td>
                      <td style={{ color: "var(--pm-ink-muted)" }}>{unitLabel(it.rate, it.model, m)}</td>
                      <td style={{ fontFamily: "var(--pm-font-mono)", fontWeight: 600 }}>{priceDisplay(it)}</td>
                      <td><div style={{ display: "flex", gap: 6 }}><button type="button" className="pm-btn pm-btn-outline" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => toggleCompare(it.slug)}>{compareSlugs.includes(it.slug) ? "✓ " : ""}{m.btnCompare}</button><a className="pm-btn pm-btn-ghost" style={{ padding: "4px 8px", fontSize: 12 }} href={localizePath(`/tools/${it.slug}`, locale)}>{m.btnDetails}</a></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {filtered.length > visible.length && <div className="pm-load-more"><button type="button" className="pm-btn pm-btn-outline" onClick={() => setLimit((n) => n + 20)}>{fmt(m.loadMore, { remaining: filtered.length - visible.length })}</button></div>}
        </div>
      </section>

      {discovered.length > 0 && (
        <section className="pm-section">
          <div className="pm-section-head"><h2>{m.ossSectionTitle}</h2><p>{m.ossSectionSub}</p></div>
          <div className="pm-grid-3">
            {discovered.map((d) => (
              <article key={d.slug} className="pm-panel-soft">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
                  <strong style={{ fontFamily: "var(--pm-font-display)" }}><a href={d.githubUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>{d.name}</a></strong>
                  <span className="pm-badge pm-badge-oss">{d.license} · {d.stars.toLocaleString("en-US")}★</span>
                </div>
                <p style={{ margin: 0, fontSize: 13.5, color: "var(--pm-ink-muted)" }}>{d.description}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="pm-section pm-panel-soft"><h3 style={{ fontSize: 16, marginBottom: 6 }}>{m.disclaimerTitle}</h3><p style={{ margin: 0, fontSize: 14, color: "var(--pm-ink-muted)" }}>{m.disclaimerBody}</p></section>

      {compareSlugs.length > 0 && (
        <div className="pm-compare-bar" role="status">
          <span>{fmt(m.compareBarSelected, { n: compareSlugs.length })}</span>
          {compareSlugs.length === 2 && <a className="pm-btn pm-btn-forest" style={{ padding: "6px 13px", fontSize: 12.5 }} href={localizePath(`/compare/${compareSlugs[0]}-vs-${compareSlugs[1]}`, locale)}>{m.compareBarOpen}</a>}
          <button type="button" className="pm-btn pm-btn-outline" style={{ padding: "6px 11px", fontSize: 12.5 }} onClick={() => setCompareSlugs([])}>{m.compareBarClear}</button>
        </div>
      )}
    </main>
  );
}
