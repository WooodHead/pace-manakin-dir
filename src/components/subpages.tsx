import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { bySlug, estimateMonthly, formatMoney, items, logoPath, previewPath } from "../lib/catalog";
import { DEFAULT_LOCATIONS, DEFAULT_MEMBERS } from "../lib/constants";
import type { GuideDoc } from "../lib/guides";
import { fmt } from "../lib/i18n";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { catLabel, modelLabel, unitLabel } from "../lib/labels";

export function ToolDetailView(props: { slug: string; locale: SiteLocale; m: Messages }) {
  const { slug, locale, m } = props; const it = bySlug.get(slug); if (!it) return null;
  const estAnn = estimateMonthly(it, { members: DEFAULT_MEMBERS, locations: DEFAULT_LOCATIONS, cycle: "annual" });
  const estMo = estimateMonthly(it, { members: DEFAULT_MEMBERS, locations: DEFAULT_LOCATIONS, cycle: "monthly" });
  const related = items.filter((x) => x.cat === it.cat && x.slug !== it.slug).slice(0, 6);
  return (
    <main className="pm-main">
      <p style={{ marginTop: 0, marginBottom: 14 }}><a href={localizePath("/", locale)} style={{ color: "var(--pm-forest)", textDecoration: "none", fontWeight: 600 }}>← {m.toolBack}</a></p>
      <div className="pm-grid-2" style={{ alignItems: "start" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}><img className="pm-logo" src={logoPath(it.slug)} alt={`${it.name} logo`} width={40} height={40} style={{ width: 40, height: 40 }} /><div><h1 style={{ fontSize: 28 }}>{it.name}</h1><div style={{ display: "flex", gap: 6, marginTop: 4 }}><span className="pm-badge">{catLabel(it.cat, m)}</span><span className={`pm-badge ${it.model === "commercial" ? "pm-badge-commercial" : it.model === "freemium" ? "pm-badge-freemium" : it.model === "oss" ? "pm-badge-oss" : ""}`}>{modelLabel(it.model, m)}</span></div></div></div>
          <p style={{ color: "var(--pm-ink-muted)", marginTop: 0 }}>{it.desc}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}><a className="pm-btn pm-btn-forest" href={it.url} target="_blank" rel="noopener noreferrer">{m.toolVisitSite}</a><a className="pm-btn pm-btn-outline" href={it.pricingUrl} target="_blank" rel="noopener noreferrer">{m.toolVisitPricing}</a></div>
          <div className="pm-table-wrap"><table className="pm-table"><tbody>
            <tr><th>{m.colUnit}</th><td>{unitLabel(it.rate, it.model, m)}</td></tr>
            <tr><th>{fmt(m.toolEstAtCurrent, { members: DEFAULT_MEMBERS, locations: DEFAULT_LOCATIONS, cycle: m.cycleAnnual })}</th><td>{estAnn === null ? m.modelQuote : estAnn === 0 ? m.freeLabel : `${formatMoney(estAnn)}${m.perMoSuffix}`}</td></tr>
            <tr><th>{fmt(m.toolEstAtCurrent, { members: DEFAULT_MEMBERS, locations: DEFAULT_LOCATIONS, cycle: m.cycleMonthly })}</th><td>{estMo === null ? m.modelQuote : estMo === 0 ? m.freeLabel : `${formatMoney(estMo)}${m.perMoSuffix}`}</td></tr>
            {it.rate && <tr><th>{m.toolPricingNote}</th><td>{it.rate.note}</td></tr>}
            {it.oss && <tr><th>{m.toolOssLicense}</th><td>{it.oss.license} · {it.oss.stars.toLocaleString("en-US")} {m.starsLabel}</td></tr>}
            <tr><th>{m.toolVerifiedDate}</th><td>{it.rate?.verifiedDate || it.oss?.pushedAt || "2026-12-25"}</td></tr>
          </tbody></table></div>
        </div>
        <div className="pm-card"><img className="pm-card-thumb" src={previewPath(it.slug)} alt={`${it.name} homepage preview`} width={640} height={400} /></div>
      </div>
      <section className="pm-section"><div className="pm-section-head"><h2>{m.toolRelated}</h2></div><div className="pm-grid-3">{related.map((r) => (<article key={r.slug} className="pm-panel"><div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 6 }}><img className="pm-logo" src={logoPath(r.slug)} alt={`${r.name} logo`} width={28} height={28} loading="lazy" /><strong><a href={localizePath(`/tools/${r.slug}`, locale)} style={{ textDecoration: "none" }}>{r.name}</a></strong></div><p style={{ margin: 0, fontSize: 13.5, color: "var(--pm-ink-muted)" }}>{r.desc}</p></article>))}</div></section>
    </main>
  );
}

export function CompareIndexView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  return (<main className="pm-main"><div className="pm-page-head"><h1>{m.compareTitle}</h1><p>{m.compareSub}</p></div><div className="pm-grid-2">{COMPARE_PAIRS.map((p) => (<article key={p.slug} className="pm-panel"><h2 style={{ fontSize: 17.5, marginBottom: 6 }}><a href={localizePath(`/compare/${p.slug}`, locale)} style={{ textDecoration: "none" }}>{p.title}</a></h2><p style={{ margin: 0, fontSize: 14, color: "var(--pm-ink-muted)" }}>{p.focus}</p></article>))}</div></main>);
}

export function ComparePairView(props: { slug: string; locale: SiteLocale; m: Messages }) {
  const { slug, locale, m } = props; const parts = slug.split("-vs-"); const a = bySlug.get(parts[0] || ""); const b = bySlug.get(parts[1] || "");
  if (!a || !b) return <main className="pm-main"><p>{m.compareSelectTwo}</p><a className="pm-btn pm-btn-forest" href={localizePath("/compare", locale)}>{m.navCompare}</a></main>;
  const cases = [{ label: "1 location · 80 members (annual)", members: 80, locations: 1, cycle: "annual" as const }, { label: "1 location · 200 members (monthly)", members: 200, locations: 1, cycle: "monthly" as const }, { label: "3 locations · 450 members (annual)", members: 450, locations: 3, cycle: "annual" as const }, { label: "5 locations · 900 members (annual)", members: 900, locations: 5, cycle: "annual" as const }];
  return (<main className="pm-main"><div className="pm-page-head"><h1>{a.name} vs {b.name}</h1><p>{COMPARE_PAIRS.find((x) => x.slug === slug)?.focus || m.compareSub}</p></div><div className="pm-table-wrap"><table className="pm-table"><thead><tr><th>Metric</th><th>{a.name}</th><th>{b.name}</th></tr></thead><tbody><tr><td>{m.colCategory}</td><td>{catLabel(a.cat, m)}</td><td>{catLabel(b.cat, m)}</td></tr><tr><td>{m.colModel}</td><td>{modelLabel(a.model, m)}</td><td>{modelLabel(b.model, m)}</td></tr><tr><td>{m.colUnit}</td><td>{unitLabel(a.rate, a.model, m)}</td><td>{unitLabel(b.rate, b.model, m)}</td></tr>{cases.map((c) => { const ea = estimateMonthly(a, c); const eb = estimateMonthly(b, c); return <tr key={c.label}><td>{c.label}</td><td>{ea === null ? m.modelQuote : ea === 0 ? m.freeLabel : `${formatMoney(ea)}${m.perMoSuffix}`}</td><td>{eb === null ? m.modelQuote : eb === 0 ? m.freeLabel : `${formatMoney(eb)}${m.perMoSuffix}`}</td></tr>; })}<tr><td>{m.toolPricingNote}</td><td>{a.rate?.note || a.desc}</td><td>{b.rate?.note || b.desc}</td></tr></tbody></table></div></main>);
}

export function BudgetIndexView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  return (<main className="pm-main"><div className="pm-page-head"><h1>{m.budgetTitle}</h1><p>{m.budgetSub}</p></div><div className="pm-grid-3">{BUDGET_SCENARIOS.map((s) => (<article key={s.slug} className="pm-panel"><h2 style={{ fontSize: 17.5, marginBottom: 6 }}><a href={localizePath(`/budget/${s.slug}`, locale)} style={{ textDecoration: "none" }}>{s.title}</a></h2><p style={{ margin: "0 0 8px", fontSize: 13.5, color: "var(--pm-ink-muted)" }}>{s.persona}</p><div style={{ fontFamily: "var(--pm-font-mono)", fontSize: 12, color: "var(--pm-forest)" }}>{s.members} members · {s.locations} loc · {s.cycle}</div></article>))}</div></main>);
}

export function BudgetScenarioView(props: { slug: string; locale: SiteLocale; m: Messages }) {
  const { slug, locale, m } = props; const s = BUDGET_SCENARIOS.find((x) => x.slug === slug); if (!s) return null;
  const priced = items.filter((it) => it.rate !== null || it.model === "oss");
  return (<main className="pm-main"><div className="pm-page-head"><h1>{s.title}</h1><p>{s.persona} · {s.members} members · {s.locations} loc ({s.cycle})</p></div><div className="pm-table-wrap"><table className="pm-table"><thead><tr><th>{m.colPlatform}</th><th>{m.colCategory}</th><th>{m.colUnit}</th><th>{m.colEstMo}</th></tr></thead><tbody>{priced.map((it) => { const est = estimateMonthly(it, { members: s.members, locations: s.locations, cycle: s.cycle }); return (<tr key={it.slug}><td><a href={localizePath(`/tools/${it.slug}`, locale)} style={{ textDecoration: "none", fontWeight: 600 }}>{it.name}</a></td><td>{catLabel(it.cat, m)}</td><td>{unitLabel(it.rate, it.model, m)}</td><td style={{ fontFamily: "var(--pm-font-mono)" }}>{est === null ? m.modelQuote : est === 0 ? m.freeLabel : `${formatMoney(est)}${m.perMoSuffix}`}</td></tr>); })}</tbody></table></div></main>);
}

export function GuidesIndexView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props; const isZh = locale === "zh" || locale === "zh-tw";
  return (<main className="pm-main"><div className="pm-page-head"><h1>{m.guidesTitle}</h1><p>{m.guidesSub}</p><p style={{ fontSize: 13.5, color: "var(--pm-forest)", marginTop: 8 }}>{m.guidesBilingualNotice}</p></div><div className="pm-grid-2">{GUIDES.map((g) => (<article key={g.slug} className="pm-panel"><div style={{ fontFamily: "var(--pm-font-mono)", fontSize: 11.5, color: "var(--pm-ink-soft)", marginBottom: 6 }}>{g.publishedDate}</div><h2 style={{ fontSize: 19, marginBottom: 8 }}><a href={localizePath(`/guides/${g.slug}`, locale)} style={{ textDecoration: "none" }}>{isZh ? g.titleZh : g.titleEn}</a></h2><p style={{ margin: 0, fontSize: 14.5, color: "var(--pm-ink-muted)" }}>{isZh ? g.summaryZh : g.summaryEn}</p></article>))}</div></main>);
}

export function GuideArticleView(props: { doc: GuideDoc; locale: SiteLocale; m: Messages }) {
  const { doc, m } = props;
  return (<main className="pm-main"><article className="pm-guide-article"><div style={{ fontFamily: "var(--pm-font-mono)", fontSize: 12, color: "var(--pm-ink-soft)", marginBottom: 8 }}>{doc.publishedDate}</div><h1>{doc.title}</h1>{doc.subtitle && <p style={{ fontSize: 17, marginTop: 8 }}>{doc.subtitle}</p>}{doc.disclaimer && <div className="pm-panel-soft" style={{ margin: "20px 0", fontSize: 14 }}>{doc.disclaimer}</div>}{doc.sections.map((sec) => (<section key={sec.heading}><h2>{sec.heading}</h2>{sec.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}{sec.bullets && <ul>{sec.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>}{sec.table && (<div className="pm-table-wrap" style={{ margin: "16px 0" }}><table className="pm-table"><thead><tr>{sec.table.headers.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{sec.table.rows.map((row, ri) => <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>)}</tbody></table></div>)}</section>))}{doc.faqs && doc.faqs.length > 0 && (<section><h2>{m.guideFaq}</h2>{doc.faqs.map((f, i) => <div key={i} style={{ marginBottom: 14 }}><h3 style={{ fontSize: 16.5, marginBottom: 4 }}>{f.q}</h3><p style={{ marginTop: 0 }}>{f.a}</p></div>)}</section>)}{doc.sources && doc.sources.length > 0 && (<section><h2>{m.guideSources}</h2><ul>{doc.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul></section>)}</article></main>);
}
