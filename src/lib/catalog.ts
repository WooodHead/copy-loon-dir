import rawCatalog from "../data/catalog.json";

export type CategoryId =
  | "endpoint-backup"
  | "server-cloud-backup"
  | "saas-m365-backup"
  | "database-backup"
  | "disaster-recovery";

export type PricingModel = "commercial" | "freemium" | "oss" | "quote";
export type BillingCycle = "annual" | "monthly";

export interface RateCard {
  unit: "per_endpoint" | "per_tb" | "per_seat" | "base_plus_endpoint" | "flat_tier";
  planName: string;
  annualMonthly: number;
  monthlyRate: number;
  includedEndpoints?: number;
  perEndpointFee?: number;
  perTbFee?: number;
  freeTier?: boolean;
  note: string;
  sourceUrl: string;
  verifiedDate: string;
}

export interface OssInfo {
  repo: string;
  license: string;
  stars: number;
  pushedAt: string;
  archived?: boolean;
}

export interface BackupTool {
  slug: string;
  name: string;
  cat: CategoryId;
  model: PricingModel;
  desc: string;
  url: string;
  pricingUrl: string;
  rate: RateCard | null;
  oss?: OssInfo | null;
}

export interface EstimateInputs {
  endpoints: number;
  tb: number;
  seats: number;
  cycle: BillingCycle;
}

export const CATEGORIES: CategoryId[] = [
  "endpoint-backup",
  "server-cloud-backup",
  "saas-m365-backup",
  "database-backup",
  "disaster-recovery",
];

const catalogData = rawCatalog as { verifiedDate: string; items: BackupTool[] };
export const CATALOG_VERIFIED_DATE = catalogData.verifiedDate;
export const items: BackupTool[] = catalogData.items;
export const pricedItems: BackupTool[] = items.filter((it) => it.rate !== null || it.model === "oss");
export const bySlug = new Map<string, BackupTool>(items.map((it) => [it.slug, it]));

export function estimateMonthly(item: BackupTool, input: EstimateInputs): number | null {
  if (item.model === "oss") return 0;
  const r = item.rate;
  if (!r) return null;
  const base = input.cycle === "annual" ? r.annualMonthly : r.monthlyRate;
  if (r.unit === "per_endpoint") {
    return Math.round(input.endpoints * base * 100) / 100;
  }
  if (r.unit === "per_tb") {
    return Math.round(input.tb * base * 100) / 100;
  }
  if (r.unit === "per_seat") {
    return Math.round(input.seats * base * 100) / 100;
  }
  if (r.unit === "base_plus_endpoint") {
    const extraEp = Math.max(0, input.endpoints - (r.includedEndpoints ?? 0));
    return Math.round((base + extraEp * (r.perEndpointFee ?? 0) + input.tb * (r.perTbFee ?? 0)) * 100) / 100;
  }
  return Math.round(base * 100) / 100;
}

export function formatMoney(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: n % 1 === 0 ? 0 : 2 })}`;
}

export function middleRange(input: EstimateInputs): { low: number; high: number; sampleCount: number } {
  const vals = items
    .filter((it) => it.rate !== null && it.model !== "oss")
    .map((it) => estimateMonthly(it, input))
    .filter((v): v is number => v !== null && v > 0)
    .sort((a, b) => a - b);
  if (vals.length < 4) return { low: 0, high: 0, sampleCount: vals.length };
  return {
    low: Math.round(vals[Math.floor(vals.length * 0.2)]),
    high: Math.round(vals[Math.floor(vals.length * 0.8)]),
    sampleCount: vals.length,
  };
}

export function logoPath(slug: string): string {
  return `/media/items/logos/${slug}.png`;
}

export function previewPath(slug: string): string {
  return `/media/items/previews/${slug}.jpg`;
}
