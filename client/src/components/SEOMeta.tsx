/**
 * SEOMeta — emits per-route head tags using React 19's native head JSX.
 *
 * Why this rewrite: the previous version mutated `document` during render
 * (anti-pattern; double-fires under Strict Mode, races with concurrent
 * rendering, loses tags on fast navigation). React 19 hoists <title>,
 * <meta>, and <link> rendered anywhere in the tree to <head> and dedupes
 * them — works for both client-side and any future SSR/prerender path.
 *
 * The static index.html still ships sensible homepage defaults so the very
 * first paint (and bots that ignore JS) gets something. When this component
 * mounts on a route, it overrides them.
 */
import { useEffect } from "react";
import { useLocation } from "wouter";
import SEARCH_DESCRIPTIONS from "@/lib/searchDescriptions.json";
import { META_DESCRIPTION } from "@/lib/positioning";
import { SITE_URL, SITE_NAME, AUTHOR_NAME, OG_DEFAULT_IMAGE, ogImageUrl } from "@/lib/site";
import { ORG_ID, ORG_SAME_AS, PERSON_ID, PERSON_SAME_AS, SITE_ID } from "@/lib/channels";

interface SEOMetaProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  /** og:type. "webpage" is accepted as an alias for "website" for legacy callers. */
  type?: "website" | "article" | "book" | "profile" | "webpage";
  author?: string;
  publishedDate?: string;
  modifiedDate?: string;
  noindex?: boolean;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

/** The short ending every search title carries. The full name stays in
 *  og:site_name and on the pages that are about James himself. */
const TITLE_SUFFIX = "LiveWell";

/** Search title. The site name is left off when the page title already names
 *  the site, or when the page title is already longer than 54 characters. */
export function searchTitle(title: string): string {
  const whole = title.trim();
  const bare = whole.length > 65 ? whole.replace(/ \| LiveWell$/, "") : whole;
  if (bare.includes("James Bell") || bare.includes("LiveWell") || bare.length > 54) return bare;
  return `${bare} | ${TITLE_SUFFIX}`;
}

/**
 * A search description of about 155 characters. A longer one is cut back to
 * its last whole sentence that fits, or to a whole word with an ellipsis.
 * scripts/prerender-heads.mjs carries the same function, so the browser and
 * the prerendered head agree.
 */
export function capDescription(text: string, max = 155): string {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const head = t.slice(0, max + 1);
  const end = Math.max(head.lastIndexOf(". "), head.lastIndexOf("? "));
  if (end >= 60) return t.slice(0, end + 1);
  return `${t.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:]$/, "")}\u2026`;
}

export function SEOMeta({
  title,
  description: rawDescription,
  keywords,
  image: ownImage,
  url,
  type = "website",
  author = AUTHOR_NAME,
  publishedDate,
  modifiedDate,
  noindex,
  structuredData,
}: SEOMetaProps) {
  // Brand-once: append the site name only when the title doesn't already carry
  // the brand. Matching the full SITE_NAME missed titles ending "| LiveWell" or
  // "— by James Bell", which then shipped doubled.
  const fullTitle = searchTitle(title);
  // With no card of its own, a page shares under its own title.
  const image = ownImage || ogImageUrl(title.trim());
  // Canonical: an explicit `url` always wins. Otherwise derive it from the
  // current route so each page self-canonicalizes — without this, every page
  // that omits `url` would canonicalize to the homepage (SITE_URL), telling
  // search engines those pages are duplicates of "/". Query-content pages
  // (e.g. /writing?pillar=…) pass an explicit `url` and are unaffected.
  const [pathname] = useLocation();
  // A page whose own opening line says too little to a searcher has a written one.
  const description = capDescription((SEARCH_DESCRIPTIONS as Record<string, string>)[pathname] ?? rawDescription);
  const canonicalUrl = url ?? `${SITE_URL}${pathname === "/" ? "" : pathname}`;
  // "webpage" is a legacy alias for "website" (Open Graph never had a webpage type).
  const ogType: "website" | "article" | "book" | "profile" =
    type === "webpage" ? "website" : type;
  const schemas = Array.isArray(structuredData)
    ? structuredData
    : structuredData
      ? [structuredData]
      : [];
  const schemaKey = schemas.map((s) => (s as { "@type"?: unknown })["@type"]).join(",");

  // The prerendered head (scripts/prerender-heads.mjs) already holds this
  // page's title, description, canonical and structured data; this page
  // renders its own once the app runs. Each kind is said once: where the
  // page renders its own, the static copy goes (the audit of 2026-12-02
  // found every JSON-LD block twice). Static structured data of a kind the
  // page does not render (a film's VideoObject, a hub's breadcrumbs) stays.
  useEffect(() => {
    dropStaticCopies(document);
  }, [fullTitle, description, canonicalUrl, schemaKey]);

  return (
    <>
      <title data-lw-seo="">{fullTitle}</title>
      <meta name="description" content={description} data-lw-seo="" />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="author" content={author} />
      {/* "follow", matching the prerendered head (scripts/prerender-heads.mjs):
          a noindex page's links still pass readers and equity on. */}
      {noindex && <meta name="robots" content="noindex, follow" />}

      {/* Canonical */}
      <link rel="canonical" href={canonicalUrl} data-lw-seo="" />

      {/* Open Graph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={SITE_NAME} />
      {publishedDate && (
        <meta property="article:published_time" content={publishedDate} />
      )}
      {modifiedDate && (
        <meta property="article:modified_time" content={modifiedDate} />
      )}
      {ogType === "article" && (
        <meta property="article:author" content={author} />
      )}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* JSON-LD */}
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          data-lw-seo=""
          // Escape "<" so a literal "</script>" inside any field (article
          // bodies travel through here) can never close the tag early; it is
          // valid JSON and parses identically.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
}

const LD = 'script[type="application/ld+json"]';
const ldType = (el: Element): string => {
  try {
    return String((JSON.parse(el.textContent ?? "") as { "@type"?: unknown })["@type"] ?? "");
  } catch {
    return "";
  }
};

/**
 * Remove the static copy of each head tag this page renders itself (marked
 * data-lw-seo): the title, description and canonical, and a JSON-LD block of
 * a type the page renders. Exported for its test.
 */
export function dropStaticCopies(doc: Document): void {
  for (const sel of ["title", 'meta[name="description"]', 'link[rel="canonical"]']) {
    if (doc.querySelector(`${sel}[data-lw-seo]`)) doc.querySelectorAll(`${sel}:not([data-lw-seo])`).forEach((n) => n.remove());
  }
  const own = new Set(Array.from(doc.querySelectorAll(`${LD}[data-lw-seo]`)).map(ldType));
  doc.querySelectorAll(`${LD}:not([data-lw-seo])`).forEach((n) => {
    if (own.has(ldType(n))) n.remove();
  });
}

// ─── Schema helpers ─────────────────────────────────────────────────────

export function getPersonSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: AUTHOR_NAME,
    url: `${SITE_URL}/about`,
    image: `${SITE_URL}/images/james-bell-portrait.jpg`,
    jobTitle: "Pastor and writer",
    description: "James Bell is a pastor and a writer.",
    knowsAbout: [
      "Christian theology",
      "Church history",
      "Secularization",
      "Christian nationalism",
      "Biblical interpretation",
      "Pastoral ministry",
      "Covocational ministry",
    ],
    sameAs: PERSON_SAME_AS,
    mainEntityOfPage: `${SITE_URL}/about`,
  };
}

export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: "LiveWell Publishing & Media",
    alternateName: SITE_NAME,
    url: SITE_URL,
    description:
      "Connecting the depth of theology to the weight of everyday life.",
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/logo-512.png`,
      width: 512,
      height: 512,
    },
    founder: { "@id": PERSON_ID },
    sameAs: ORG_SAME_AS,
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_ID,
    name: SITE_NAME,
    url: SITE_URL,
    description: META_DESCRIPTION,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function getLearningResourceSchema(name: string, url: string, about: string) {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name,
    url,
    about,
    isPartOf: { "@type": "CreativeWork", name: "The Study Bible", url: `${SITE_URL}/study/bible` },
    learningResourceType: "Study notes",
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
  };
}

export function getArticleSchema(
  title: string,
  description: string,
  publishedDate: string,
  modifiedDate?: string,
  image?: string,
  url?: string,
  articleBody?: string,
  wordCount?: number,
  articleSection?: string,
  authorName?: string,
  abstractText?: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: image ?? OG_DEFAULT_IMAGE,
    url: url ?? SITE_URL,
    datePublished: publishedDate,
    dateModified: modifiedDate ?? publishedDate,
    inLanguage: "en",
    ...(articleSection ? { articleSection } : {}),
    ...(abstractText ? { abstract: abstractText } : {}),
    ...(articleBody ? { articleBody } : {}),
    ...(wordCount ? { wordCount } : {}),
    author: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: authorName ?? AUTHOR_NAME,
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo-512.png`,
        width: 512,
        height: 512,
      },
    },
    isPartOf: { "@id": SITE_ID },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url ?? SITE_URL,
    },
  };
}

export function getBookSchema(
  title: string,
  description: string,
  author: string = AUTHOR_NAME,
  image?: string,
  url?: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name: title,
    description,
    author: { "@type": "Person", "@id": PERSON_ID, name: author, url: `${SITE_URL}/about` },
    publisher: { "@id": ORG_ID },
    image,
    url,
  };
}

export function getBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Reduce markdown/HTML to a single trimmed line of plain text, capped in
 * length. JSON-LD wants clean strings, not rendered markup — this strips tags,
 * links, and emphasis marks so what an answer engine reads matches what a human
 * reads. Coerces any input to a string so JSON.stringify never breaks on it.
 */
function toPlainText(input: string, maxLen = 300): string {
  const text = String(input ?? "")
    .replace(/<[^>]*>/g, " ") // HTML tags
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // markdown images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // markdown links -> their text
    .replace(/[*_`~#>]/g, "") // emphasis / code / heading / blockquote marks
    .replace(/\s+/g, " ") // collapse whitespace (incl. newlines)
    .trim();
  return text.length > maxLen ? `${text.slice(0, maxLen).trimEnd()}…` : text;
}

export function getFAQPageSchema(
  items: { question: string; answer: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: toPlainText(i.question),
      acceptedAnswer: {
        "@type": "Answer",
        text: toPlainText(i.answer),
      },
    })),
  };
}

export function getQAPageSchema(question: string, answer: string) {
  return {
    "@context": "https://schema.org",
    "@type": "QAPage",
    mainEntity: {
      "@type": "Question",
      name: toPlainText(question),
      acceptedAnswer: {
        "@type": "Answer",
        // A QAPage carries one full answer, so allow more room than an FAQ item.
        text: toPlainText(answer, 1200),
      },
    },
  };
}
