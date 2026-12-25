import type { ReactNode } from "react";
import { buildLocaleSwitchHref, LOCALE_DESCRIPTORS, localizePath, saveLocalePreference, SUPPORTED_LOCALES, type SiteLocale } from "../lib/i18n-prefix-seo";
import type { Messages } from "../lib/i18n/en";

export function SiteShell(props: { locale: SiteLocale; barePath: string; searchStr?: string; m: Messages; children: ReactNode }) {
  const { locale, barePath, searchStr = "", m, children } = props;
  const navItems = [
    { href: "/", label: m.navDirectory, match: (p: string) => p === "/" || p.startsWith("/tools/") },
    { href: "/compare", label: m.navCompare, match: (p: string) => p.startsWith("/compare") },
    { href: "/budget", label: m.navBudget, match: (p: string) => p.startsWith("/budget") },
    { href: "/guides", label: m.navGuides, match: (p: string) => p.startsWith("/guides") },
    { href: "/pricing", label: m.navPricing, match: (p: string) => p === "/pricing" || p === "/export" },
    { href: "/submit", label: m.navSubmit, match: (p: string) => p === "/submit" },
    { href: "/account", label: m.navAccount, match: (p: string) => p === "/account" },
  ];
  return (
    <>
      <header className="pm-topbar">
        <div className="pm-topbar-inner">
          <a className="pm-brand" href={localizePath("/", locale)}><span className="pm-monogram" aria-hidden="true">PM</span><span>{m.brandName}</span></a>
          <nav className="pm-nav" aria-label="Primary">
            {navItems.map((it) => <a key={it.href} href={localizePath(it.href, locale)} className={it.match(barePath) ? "is-active" : undefined}>{it.label}</a>)}
          </nav>
          <div className="pm-top-actions">
            <select className="pm-locale-select" aria-label="Language" value={locale} onChange={(e) => { saveLocalePreference("pm_locale", e.target.value); window.location.assign(buildLocaleSwitchHref(barePath, searchStr, e.target.value)); }}>
              {SUPPORTED_LOCALES.map((code) => <option key={code} value={code}>{LOCALE_DESCRIPTORS[code].nativeLabel}</option>)}
            </select>
            <a className="pm-btn pm-btn-forest pm-cta-hide-sm" href={localizePath("/export", locale)}>{m.ctaWorkbook}</a>
          </div>
        </div>
      </header>
      {children}
      <footer className="pm-footer">
        <div className="pm-footer-inner">
          <div className="pm-footer-top">
            <span><strong>{m.brandName}</strong> · {m.footerTagline}</span>
            <div className="pm-footer-links">
              <a href={localizePath("/privacy", locale)}>{m.footerPrivacy}</a>
              <a href={localizePath("/terms", locale)}>{m.footerTerms}</a>
              <a href={localizePath("/refund", locale)}>{m.footerRefund}</a>
              <a href={localizePath("/media-credits", locale)}>{m.footerCredits}</a>
            </div>
          </div>
          <div className="pm-footer-locales" aria-label="Languages">
            {SUPPORTED_LOCALES.map((code) => <a key={code} href={localizePath(barePath, code)}>{LOCALE_DESCRIPTORS[code].nativeLabel}</a>)}
          </div>
        </div>
      </footer>
    </>
  );
}
