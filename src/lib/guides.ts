import type { SiteLocale } from "./i18n-prefix-seo";
export interface GuideDoc {
  slug: string; title: string; subtitle?: string; publishedDate: string; disclaimer?: string;
  sections: Array<{ heading: string; paragraphs?: string[]; bullets?: string[]; table?: { headers: string[]; rows: string[][] }; }>;
  faqs?: Array<{ q: string; a: string }>; sources?: Array<{ label: string; url: string }>;
}
const guideLoaders: Record<string, () => Promise<GuideDoc>> = {
  "gym-and-studio-software-pricing-2026:en": () => import("../data/guides/gym-and-studio-software-pricing-2026.en.json").then((m) => m.default as GuideDoc),
  "gym-and-studio-software-pricing-2026:zh": () => import("../data/guides/gym-and-studio-software-pricing-2026.zh.json").then((m) => m.default as GuideDoc),
  "personal-training-coaching-fees-2026:en": () => import("../data/guides/personal-training-coaching-fees-2026.en.json").then((m) => m.default as GuideDoc),
  "personal-training-coaching-fees-2026:zh": () => import("../data/guides/personal-training-coaching-fees-2026.zh.json").then((m) => m.default as GuideDoc),
  "martial-arts-and-boutique-booking-pricing-2026:en": () => import("../data/guides/martial-arts-and-boutique-booking-pricing-2026.en.json").then((m) => m.default as GuideDoc),
  "martial-arts-and-boutique-booking-pricing-2026:zh": () => import("../data/guides/martial-arts-and-boutique-booking-pricing-2026.zh.json").then((m) => m.default as GuideDoc),
  "open-source-gym-workout-and-club-audit-2026:en": () => import("../data/guides/open-source-gym-workout-and-club-audit-2026.en.json").then((m) => m.default as GuideDoc),
  "open-source-gym-workout-and-club-audit-2026:zh": () => import("../data/guides/open-source-gym-workout-and-club-audit-2026.zh.json").then((m) => m.default as GuideDoc),
};
export async function loadGuideDoc(slug: string, locale: SiteLocale): Promise<GuideDoc | null> {
  const isZh = locale === "zh" || locale === "zh-tw";
  const loader = guideLoaders[`${slug}:${isZh ? "zh" : "en"}`] || guideLoaders[`${slug}:en`];
  if (!loader) return null;
  try { return await loader(); } catch { return null; }
}
