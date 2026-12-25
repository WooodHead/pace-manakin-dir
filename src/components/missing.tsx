import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
export function MissingRoute(props: { locale: SiteLocale }) {
  const isZh = props.locale === "zh" || props.locale === "zh-tw";
  return (
    <main className="pm-main" style={{ textAlign: "center", paddingTop: 64, paddingBottom: 80 }}>
      <h1 style={{ fontSize: 30, marginBottom: 10 }}>{isZh ? "未找到该页面（404）" : "Page not found (404)"}</h1>
      <p style={{ color: "var(--pm-ink-muted)", marginBottom: 20 }}>{isZh ? "该路径在 PaceManakin 目录中不存在。" : "The page you requested does not exist on PaceManakin."}</p>
      <a className="pm-btn pm-btn-forest" href={localizePath("/", props.locale)}>{isZh ? "返回目录首页" : "Back to directory"}</a>
    </main>
  );
}
export function MissingPage() {
  return <MissingRoute locale="en" />;
}
