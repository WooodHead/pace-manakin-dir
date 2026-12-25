import { useEffect, useState } from "react";
import { CATEGORIES, items, logoPath } from "../lib/catalog";
import { DEFAULT_LOCATIONS, DEFAULT_MEMBERS, PROD_ORIGIN, PRODUCT_ID, WINDSEED_ORIGIN } from "../lib/constants";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";
import { catLabel } from "../lib/labels";

async function startGuestCheckout(planSlug: "pro" | "featured", referenceId?: string): Promise<string | null> {
  const res = await fetch(`${WINDSEED_ORIGIN}/api/account/guest-checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: PRODUCT_ID, planSlug, ...(referenceId ? { referenceId } : {}) }) });
  if (!res.ok) return null; const d = (await res.json()) as { checkoutUrl?: string; url?: string }; return d.checkoutUrl || d.url || null;
}

export function PricingView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props; const [err, setErr] = useState("");
  const buyPro = async () => { setErr(""); const u = await startGuestCheckout("pro"); if (u) window.location.assign(u); else setErr(m.buyCheckoutErr); };
  return (
    <main className="pm-main">
      <div className="pm-page-head"><h1>{m.pricingTitle}</h1><p>{m.pricingSub}</p></div>
      <div className="pm-grid-2">
        <div className="pm-panel"><h2 style={{ fontSize: 22 }}>{m.proTitle}</h2><div style={{ fontFamily: "var(--pm-font-mono)", fontSize: 34, fontWeight: 700, color: "var(--pm-forest)", margin: "10px 0 4px" }}>{m.proPrice}</div><p style={{ color: "var(--pm-ink-soft)", marginTop: 0 }}>{m.proPeriod}</p><p>{m.proDesc}</p><ul><li>{m.proF1}</li><li>{m.proF2}</li><li>{m.proF3}</li><li>{m.proF4}</li></ul><button type="button" className="pm-btn pm-btn-forest" onClick={buyPro}>{m.proCta}</button></div>
        <div className="pm-panel"><h2 style={{ fontSize: 22 }}>{m.featTitle}</h2><div style={{ fontFamily: "var(--pm-font-mono)", fontSize: 34, fontWeight: 700, color: "var(--pm-clay)", margin: "10px 0 4px" }}>{m.featPrice}</div><p style={{ color: "var(--pm-ink-soft)", marginTop: 0 }}>{m.featPeriod}</p><p>{m.featDesc}</p><ul><li>{m.featF1}</li><li>{m.featF2}</li><li>{m.featF3}</li><li>{m.featF4}</li></ul><a className="pm-btn pm-btn-outline" href={localizePath("/submit", locale)}>{m.featCta}</a></div>
      </div>
      {err && <p style={{ color: "var(--pm-clay)", marginTop: 12 }}>{err}</p>}
    </main>
  );
}

export function ExportView(props: { locale: SiteLocale; m: Messages }) {
  const { m } = props; const [members, setMembers] = useState(DEFAULT_MEMBERS); const [locations, setLocations] = useState(DEFAULT_LOCATIONS); const [cycle, setCycle] = useState<"annual" | "monthly">("annual"); const [owned, setOwned] = useState(false); const [err, setErr] = useState("");
  useEffect(() => { const sp = new URLSearchParams(window.location.search); if (sp.get("members")) setMembers(Math.max(1, Number(sp.get("members")) || DEFAULT_MEMBERS)); if (sp.get("locations")) setLocations(Math.max(1, Number(sp.get("locations")) || DEFAULT_LOCATIONS)); if (sp.get("cycle") === "monthly") setCycle("monthly"); fetch("/api/account/me").then((r) => (r.ok ? r.json() : null)).then((raw) => setOwned(Boolean((raw as { active?: boolean } | null)?.active))).catch(() => {}); }, []);
  const buy = async () => { setErr(""); const u = await startGuestCheckout("pro"); if (u) window.location.assign(u); else setErr(m.buyCheckoutErr); };
  return (
    <main className="pm-main"><div className="pm-page-head"><h1>{m.exportTitle}</h1><p>{m.exportSub}</p></div>
      <div className="pm-panel" style={{ maxWidth: 620 }}>
        <div className="pm-grid-2"><div className="pm-field"><label htmlFor="ex-m">{m.membersLabel}</label><input id="ex-m" type="number" min={1} max={50000} value={members} onChange={(e) => setMembers(Math.max(1, Number(e.target.value) || 1))} /></div><div className="pm-field"><label htmlFor="ex-l">{m.locationsLabel}</label><input id="ex-l" type="number" min={1} max={500} value={locations} onChange={(e) => setLocations(Math.max(1, Number(e.target.value) || 1))} /></div></div>
        <div className="pm-field" style={{ marginTop: 12 }}><label htmlFor="ex-c">{m.cycleLabel}</label><select id="ex-c" value={cycle} onChange={(e) => setCycle(e.target.value as "annual" | "monthly")}><option value="annual">{m.cycleAnnual}</option><option value="monthly">{m.cycleMonthly}</option></select></div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <a className="pm-btn pm-btn-outline" href={`/api/export/workbook?mode=sample&members=${members}&locations=${locations}&cycle=${cycle}`}>{m.exportSampleBtn}</a>
          {owned ? <a className="pm-btn pm-btn-forest" href={`/api/export/workbook?mode=pro&members=${members}&locations=${locations}&cycle=${cycle}`}>{m.exportProOwnedBtn}</a> : <button type="button" className="pm-btn pm-btn-forest" onClick={buy}>{m.exportProBuyBtn}</button>}
        </div>
        {err && <p style={{ color: "var(--pm-clay)", marginTop: 12 }}>{err}</p>}
      </div>
    </main>
  );
}

export function SubmitView(props: { locale: SiteLocale; m: Messages }) {
  const { m } = props; const [toolName, setToolName] = useState(""); const [website, setWebsite] = useState(""); const [category, setCategory] = useState(CATEGORIES[0]); const [summary, setSummary] = useState(""); const [pricingModel, setPricingModel] = useState<"commercial" | "freemium" | "oss" | "quote">("commercial"); const [startingPrice, setStartingPrice] = useState(""); const [contactEmail, setContactEmail] = useState(""); const [tier, setTier] = useState<"free" | "featured">("free"); const [status, setStatus] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setStatus("");
    try {
      const r = await fetch("/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ toolName, website, category, summary, pricingModel, startingPrice, contactEmail, tier }) });
      if (!r.ok) { setStatus(m.submitErrMsg); return; }
      const d = (await r.json()) as { id?: string };
      if (tier === "featured") { const u = await startGuestCheckout("featured", d.id); if (u) { window.location.assign(u); return; } setStatus(m.buyCheckoutErr); return; }
      setStatus(m.submitOkMsg); setToolName(""); setWebsite(""); setSummary(""); setStartingPrice(""); setContactEmail("");
    } catch { setStatus(m.submitErrMsg); }
  };
  return (
    <main className="pm-main"><div className="pm-page-head"><h1>{m.submitTitle}</h1><p>{m.submitSub}</p></div>
      <form className="pm-panel" style={{ maxWidth: 640 }} onSubmit={submit}>
        <div className="pm-grid-2"><div className="pm-field"><label htmlFor="s-n">{m.submitNameLabel}</label><input id="s-n" required value={toolName} onChange={(e) => setToolName(e.target.value)} /></div><div className="pm-field"><label htmlFor="s-u">{m.submitUrlLabel}</label><input id="s-u" type="url" required placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} /></div></div>
        <div className="pm-grid-2" style={{ marginTop: 12 }}><div className="pm-field"><label htmlFor="s-c">{m.colCategory}</label><select id="s-c" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>{CATEGORIES.map((c) => <option key={c} value={c}>{catLabel(c, m)}</option>)}</select></div><div className="pm-field"><label htmlFor="s-m">{m.colModel}</label><select id="s-m" value={pricingModel} onChange={(e) => setPricingModel(e.target.value as typeof pricingModel)}><option value="commercial">{m.modelCommercial}</option><option value="freemium">{m.modelFreemium}</option><option value="oss">{m.modelOss}</option><option value="quote">{m.modelQuote}</option></select></div></div>
        <div className="pm-grid-2" style={{ marginTop: 12 }}><div className="pm-field"><label htmlFor="s-p">{m.submitPriceLabel}</label><input id="s-p" placeholder="$99/mo or MIT" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} /></div><div className="pm-field"><label htmlFor="s-e">{m.submitEmailLabel}</label><input id="s-e" type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} /></div></div>
        <div className="pm-field" style={{ marginTop: 12 }}><label htmlFor="s-s">{m.submitSummaryLabel}</label><textarea id="s-s" required minLength={12} value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
        <div className="pm-field" style={{ marginTop: 12 }}><label htmlFor="s-t">{m.submitTierLabel}</label><select id="s-t" value={tier} onChange={(e) => setTier(e.target.value as "free" | "featured")}><option value="free">{m.submitTierFree}</option><option value="featured">{m.submitTierFeatured}</option></select></div>
        <button type="submit" className="pm-btn pm-btn-forest" style={{ marginTop: 14 }}>{tier === "featured" ? m.featCta : m.submitBtn}</button>
        {status && <p style={{ marginTop: 12, color: "var(--pm-forest)", fontWeight: 600 }}>{status}</p>}
      </form>
    </main>
  );
}

export function AccountView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props; const [me, setMe] = useState<{ loggedIn?: boolean; email?: string; active?: boolean } | null>(null); const [presets, setPresets] = useState<Array<{ id: string; label: string }>>([]);
  useEffect(() => {
    fetch("/api/account/me").then((r) => (r.ok ? r.json() : null)).then((raw) => {
      const d = raw as { loggedIn?: boolean; email?: string; active?: boolean } | null; setMe(d || { loggedIn: false });
      if (d?.loggedIn) fetch("/api/presets").then((pr) => (pr.ok ? pr.json() : null)).then((pRaw) => { const pd = pRaw as { presets?: typeof presets } | null; if (Array.isArray(pd?.presets)) setPresets(pd.presets); }).catch(() => {});
    }).catch(() => setMe({ loggedIn: false }));
  }, []);
  const signInUrl = `${WINDSEED_ORIGIN}/api/account/google/start?returnTo=${encodeURIComponent(`${PROD_ORIGIN}${localizePath("/account", locale)}`)}`;
  return (
    <main className="pm-main"><div className="pm-page-head"><h1>{m.accountTitle}</h1><p>{m.accountSub}</p></div>
      <div className="pm-panel" style={{ maxWidth: 620 }}>
        {!me?.loggedIn ? (<><p>{m.accountSignInPrompt}</p><a className="pm-btn pm-btn-forest" href={signInUrl}>{m.accountGoogleBtn}</a></>) : (<><p><strong>{me.email}</strong> · {me.active ? m.accountProActive : m.accountFreeTier}</p><div style={{ display: "flex", gap: 10, marginBottom: 18 }}><a className="pm-btn pm-btn-outline" href={localizePath("/export", locale)}>{m.navPricing}</a><button type="button" className="pm-btn pm-btn-ghost" onClick={async () => { await fetch("/api/account/logout", { method: "POST" }); window.location.reload(); }}>{m.accountSignOut}</button></div><h2 style={{ fontSize: 18, marginBottom: 8 }}>{m.accountPresetsTitle}</h2>{presets.length === 0 ? <p style={{ color: "var(--pm-ink-muted)" }}>{m.accountNoPresets}</p> : <ul>{presets.map((p) => <li key={p.id}>{p.label}</li>)}</ul>}</>)}
      </div>
    </main>
  );
}

export function InfoPageView(props: { kind: "privacy" | "terms" | "refund" | "media-credits"; locale: SiteLocale; m: Messages }) {
  const { kind, locale, m } = props;
  if (kind === "media-credits") return (<main className="pm-main"><div className="pm-page-head"><h1>{m.creditsTitle}</h1><p>{m.creditsSub}</p></div><div className="pm-grid-3">{items.slice(0, 60).map((it) => (<div key={it.slug} className="pm-panel" style={{ display: "flex", gap: 10, alignItems: "center" }}><img className="pm-logo" src={logoPath(it.slug)} alt={`${it.name} logo`} width={28} height={28} loading="lazy" /><div style={{ minWidth: 0 }}><div style={{ fontWeight: 600, fontSize: 14 }}><a href={localizePath(`/tools/${it.slug}`, locale)} style={{ textDecoration: "none" }}>{it.name}</a></div><div style={{ fontSize: 12, color: "var(--pm-ink-soft)" }}>{it.url.replace(/^https?:\/\//, "").split("/")[0]}</div></div></div>))}</div></main>);
  const title = kind === "privacy" ? m.footerPrivacy : kind === "terms" ? m.footerTerms : m.footerRefund;
  const body = kind === "privacy" ? m.privacyBody : kind === "terms" ? m.termsBody : m.refundBody;
  return (<main className="pm-main"><article className="pm-guide-article"><h1>{title}</h1><p style={{ marginTop: 14 }}>{body}</p><p style={{ marginTop: 18 }}><a className="pm-btn pm-btn-outline" href={localizePath("/", locale)}>{m.backHome}</a></p></article></main>);
}
