/**
 * Book JSON-LD for an ebook that is for sale: what the page itself shows,
 * its price included. No rating, no ISBN, no date.
 */
import { booksShelfOffer } from "@/lib/booksShelfPricing";
import { SHELF_ITEMS } from "@/lib/shelfItems";
import { SITE_URL } from "@/lib/site";

export function ebookSchema(folder: string): Record<string, unknown>[] {
  const book = SHELF_ITEMS.find((i) => i.folder === folder)!;
  const offer = booksShelfOffer(folder);
  const url = `${SITE_URL}${book.page}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Book",
      "@id": `${url}#book`,
      name: book.title,
      alternativeHeadline: book.subtitle,
      description: book.line,
      url,
      image: `${SITE_URL}${book.cover.share}`,
      inLanguage: "en-US",
      bookFormat: "https://schema.org/EBook",
      ...(book.pages ? { numberOfPages: book.pages } : {}),
      author: { "@type": "Person", "@id": `${SITE_URL}/about#james-bell`, name: "James Bell", url: `${SITE_URL}/about` },
      publisher: { "@id": `${SITE_URL}/#organization` },
      ...(offer
        ? { offers: { "@type": "Offer", url, price: offer.individual.toFixed(2), priceCurrency: "USD", availability: "https://schema.org/InStock" } }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Books", item: `${SITE_URL}/books` },
        { "@type": "ListItem", position: 3, name: book.title, item: url },
      ],
    },
  ];
}
