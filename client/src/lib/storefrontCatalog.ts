/**
 * The downloadable study-guide and pastor-resource catalog.
 * Source: client/src/data/storefront-catalog-verified.json (111 items, 3 bundles).
 * Each card uses its WebP cover. Checkout stays off until the server says
 * STAGED_CHECKOUT_ENABLED is exactly "true".
 */
import raw from "@/data/storefront-catalog-verified.json";
import THEME_DATA from "@/data/studyguide-themes.json";

export type StorefrontAudience = "everyday" | "pastors";

export interface StorefrontBundle {
  slug: string;
  title: string;
  line: string;
  recommendedPriceUsd: number;
  churchLicensePriceUsd: number;
  cover: string;
}

export interface StorefrontItem {
  slug: string;
  title: string;
  summary: string;
  author: string;
  publisher: string;
  category: string;
  scope: string;
  topic: string;
  audience: StorefrontAudience;
  recommendedPriceUsd: number;
  churchLicensePriceUsd: number;
  /** Public WebP cover, 600 by 800. */
  cover: string;
  /** Stable id. Two resources can share a slug. */
  id: string;
}

interface RawItem {
  slug: string;
  title: string;
  subtitle?: string | null;
  author?: string;
  publisher?: string;
  category: string;
  theme?: string | null;
  recommendedPriceUsd: number;
  churchLicensePriceUsd: number;
  coverWebpPath?: string;
  status?: string;
}

const PASTOR_CATEGORIES = new Set([
  "Pastoral Handbook",
  "PCN Leadership Training Manual",
  "PCN Pastor Training Lesson",
  "Pastoral Booklet",
  "Elder & Deacon Booklet",
  "Full-Length Book (LiveWell / PCN)",
]);

const SCOPE: Record<string, string> = {
  "LiveWell 5-Session Study Guide": "PDF, 5 sessions",
  "Marriage & Family Workbook": "PDF workbook",
  "Pastoral Handbook": "PDF handbook",
  "PCN Leadership Training Manual": "PDF manual",
  "PCN Pastor Training Lesson": "PDF lesson",
  "Pastoral Booklet": "PDF booklet",
  "Elder & Deacon Booklet": "PDF booklet",
  "Full-Length Book (LiveWell / PCN)": "PDF book",
  "LiveWell 6-Session Companion Study Guide": "PDF, 6 sessions",
  "LiveWell 6-Session Companion Study Guide + Retreat Track": "PDF, 6 sessions and a retreat",
};

const CATEGORY_TOPIC: Record<string, string> = {
  "Pastoral Handbook": "Pastor handbooks",
  "PCN Leadership Training Manual": "Leadership training",
  "PCN Pastor Training Lesson": "Pastor training",
  "Pastoral Booklet": "Pastor booklets",
  "Elder & Deacon Booklet": "Elders and deacons",
  "Full-Length Book (LiveWell / PCN)": "Pastor library",
};

const EXTRA_THEMES: Record<string, string> = {
  marriage: "Marriage",
  "family-and-marriage": "Marriage and family",
  "church-and-culture": "Church and culture",
  "discipleship-and-formation": "Discipleship",
};

const THEME_LABEL = new Map<string, string>([
  ...THEME_DATA.themes.map((t) => [t.id, t.label] as const),
  ...Object.entries(EXTRA_THEMES),
]);

const BUNDLE_LINES: Record<string, string> = {
  "complete-livewell-study-guide-library": "Every LiveWell study guide, plus Before You Marry, in one library.",
  "pcn-elder-and-deacon-board-kit": "The elder and deacon manuals, with six governance booklets.",
  "pcn-complete-pastor-handbook-library": "Seventeen handbooks and three full-length books for pastors.",
};

function summaryOf(item: RawItem, scope: string): string {
  const sub = (item.subtitle ?? "").replace(/\s+/g, " ").trim();
  if (!sub) return scope;
  if (sub.length <= 160) return sub;
  const cut = sub.slice(0, 157).replace(/\s+\S*$/, "").replace(/[,:;]$/, "");
  return cut.endsWith(".") ? cut : `${cut}.`;
}

function audienceOf(item: RawItem): StorefrontAudience {
  if (PASTOR_CATEGORIES.has(item.category)) return "pastors";
  if (item.theme === "leaders") return "pastors";
  if (item.publisher === "Pastors Connection Network") return "pastors";
  return "everyday";
}

function topicOf(item: RawItem): string {
  if (item.theme && THEME_LABEL.has(item.theme)) return THEME_LABEL.get(item.theme)!;
  return CATEGORY_TOPIC[item.category] ?? "Other";
}

function scopeOf(item: RawItem): string {
  const base = SCOPE[item.category] ?? "PDF";
  const sub = (item.subtitle ?? "").toLowerCase();
  if (sub.includes("six-session") && base.includes("5 sessions")) return "PDF, 6 sessions";
  return base;
}

function toItem(item: RawItem, index: number): StorefrontItem {
  const scope = scopeOf(item);
  const audience = audienceOf(item);
  return {
    slug: item.slug,
    title: item.title,
    summary: summaryOf(item, scope),
    author: item.author || "James Bell",
    publisher: item.publisher || "LiveWell Publishing",
    category: item.category,
    scope,
    topic: topicOf(item),
    audience,
    recommendedPriceUsd: item.recommendedPriceUsd,
    churchLicensePriceUsd: item.churchLicensePriceUsd,
    cover: coverUrl(item.coverWebpPath, item.slug),
    id: `${item.slug}-${index}`,
  };
}

function coverUrl(path: string | undefined, slug: string): string {
  const file = (path || `covers/${slug}.webp`).split("/").pop() || `${slug}.webp`;
  return `/covers/storefront/${file}`;
}

const catalog = raw as {
  items: RawItem[];
  bundles: { slug: string; title: string; recommendedPriceUsd: number; churchLicensePriceUsd: number; coverWebpPath?: string }[];
};

export const STOREFRONT_ITEMS: StorefrontItem[] = catalog.items
  .map(toItem)
  .sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));

export const STOREFRONT_BUNDLES: StorefrontBundle[] = catalog.bundles.map((b) => ({
  slug: b.slug,
  title: b.title,
  line: BUNDLE_LINES[b.slug] ?? "A set of resources, priced as one.",
  recommendedPriceUsd: b.recommendedPriceUsd,
  churchLicensePriceUsd: b.churchLicensePriceUsd,
  cover: coverUrl(b.coverWebpPath, b.slug),
}));

export const STOREFRONT_TOPICS: string[] = Array.from(new Set(STOREFRONT_ITEMS.map((i) => i.topic))).sort((a, b) =>
  a.localeCompare(b),
);

export function usd(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

export function priceLine(individual: number, church: number | null): string {
  if (church == null) return `Individual PDF ${usd(individual)}.`;
  return `Individual PDF ${usd(individual)}. Church or team license ${usd(church)}.`;
}

export function audienceLabel(audience: StorefrontAudience): string {
  return audience === "pastors" ? "Pastors and church leaders" : "Everyday readers";
}
