/**
 * Paid checkout for the ebooks on /books.
 * Mapped by shelf folder, never by title: the Raising Believers ebook is
 * raising-believers-ebook, and the study guide keeps raising-believers.
 * Church license is offered only when shared/storefront-price-ids.json
 * has a `${slug}:church` price.
 */
import { OWN_PRICES, storefrontPriceId } from "@shared/storefrontCheckout";
import { STOREFRONT_ITEMS } from "@/lib/storefrontCatalog";

export interface BooksShelfOffer {
  slug: string;
  individual: number;
  church: number | null;
}

/** Shelf folder under /ebook/ → checkout slug used for Stripe and the paid PDF. */
export const BOOKS_SHELF_CHECKOUT_SLUG: Record<string, string> = {
  "deconstruction-of-faith": "deconstruction-of-faith",
  "the-reliability-of-scripture": "the-reliability-of-scripture",
  "bible-and-homosexuality": "bible-and-homosexuality",
  "bible-and-transgender-identity": "bible-and-transgender-identity",
  "critical-race-theory-biblical": "critical-race-theory-biblical",
  "raising-believers": "raising-believers-ebook",
  "church-governance": "church-governance",
  "change-without-casualties": "change-without-casualties",
  "changing-the-unchangeable": "changing-the-unchangeable",
  "deacon-qualifications": "deacon-qualifications-and-selection",
  "what-elders-are-for": "what-elders-are-for",
  "qualified-elder": "qualified-elder",
  "finding-installing-elders": "finding-and-installing-elders",
  "when-elders-disagree": "when-elders-disagree",
  "removing-an-elder": "removing-an-elder",
  "the-patient-pastor": "the-patient-pastor",
  "when-god-bless-america": "a-higher-allegiance",
  "the-monster-in-the-mirror": "blind-spots",
  believe: "why-believe",
};

const CHARTER_EBOOK_USD = 6.99;

export function booksShelfOffer(folder: string): BooksShelfOffer | null {
  const slug = BOOKS_SHELF_CHECKOUT_SLUG[folder];
  if (!slug) return null;
  if (!storefrontPriceId(slug, "individual")) return null;
  const catalog = STOREFRONT_ITEMS.find((item) => item.slug === slug);
  const churchId = storefrontPriceId(slug, "church");
  return {
    slug,
    individual: slug in OWN_PRICES ? OWN_PRICES[slug].cents / 100 : (catalog?.recommendedPriceUsd ?? CHARTER_EBOOK_USD),
    church: churchId ? (catalog?.churchLicensePriceUsd ?? null) : null,
  };
}
