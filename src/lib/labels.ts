import type { CategoryId, PricingModel, RateCard } from "./catalog";
import type { Messages } from "./i18n/en";

export function catLabel(cat: CategoryId, m: Messages): string {
  if (cat === "gym-membership") return m.catGym;
  if (cat === "boutique-studio") return m.catStudio;
  if (cat === "martial-arts") return m.catMartial;
  if (cat === "personal-training") return m.catPt;
  return m.catAccess;
}
export function modelLabel(model: PricingModel, m: Messages): string {
  if (model === "commercial") return m.modelCommercial;
  if (model === "freemium") return m.modelFreemium;
  if (model === "oss") return m.modelOss;
  return m.modelQuote;
}
export function unitLabel(rate: RateCard | null, model: PricingModel, m: Messages): string {
  if (model === "oss") return "$0 / SPDX";
  if (!rate) return m.unitQuote;
  if (rate.unit === "per_location") return m.unitPerLocation;
  if (rate.unit === "base_plus_location") return m.unitBasePlusLocation;
  return m.unitFlatTier;
}
