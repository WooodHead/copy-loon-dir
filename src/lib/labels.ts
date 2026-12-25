import type { CategoryId, PricingModel, RateCard } from "./catalog";
import type { Messages } from "./i18n/en";

export function categoryLabel(cat: CategoryId, m: Messages): string {
  if (cat === "endpoint-backup") return m.catEndpoint;
  if (cat === "server-cloud-backup") return m.catServer;
  if (cat === "saas-m365-backup") return m.catSaas;
  if (cat === "database-backup") return m.catDatabase;
  return m.catDr;
}

export function modelLabel(model: PricingModel, m: Messages): string {
  if (model === "commercial") return m.modelCommercial;
  if (model === "freemium") return m.modelFreemium;
  if (model === "oss") return m.modelOss;
  return m.modelQuote;
}

export function unitLabel(unit: RateCard["unit"] | "oss" | "quote", m: Messages): string {
  if (unit === "per_endpoint") return m.unitPerEndpoint;
  if (unit === "per_tb") return m.unitPerTb;
  if (unit === "per_seat") return m.unitPerSeat;
  if (unit === "base_plus_endpoint") return m.unitBasePlusEndpoint;
  if (unit === "flat_tier") return m.unitFlatTier;
  if (unit === "oss") return m.modelOss;
  return m.unitQuote;
}
