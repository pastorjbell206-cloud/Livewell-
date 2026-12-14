/**
 * Three other essays for the end of a prerendered essay, then the shelf book
 * when the slug carries that book's argument. Same section first, then
 * neighbors in shelf order. Mirrors the shelf half of RelatedEssays.
 */
const BOOK_RULES = [
  { keywords: ["monster", "mirror", "blind-spot", "cultural-lens", "gets-the-bible-wrong", "every-generation"], href: "/books/blind-spots", title: "Blind Spots" },
  { keywords: ["god-bless-america", "nationalis", "civil-religion", "patriot", "empire", "christendom"], href: "/books/a-higher-allegiance", title: "A Higher Allegiance" },
  { keywords: ["atheis", "skeptic", "unbelie", "apologetic", "resurrection", "god-exist", "god-actually-exist", "suffering", "miracle", "trust-the-bible", "reliability", "is-the-bible", "never-heard", "only-way", "is-hell", "about-hell"], href: "/books/why-believe", title: "Why Believe?" },
];

export function bookForSlug(slug) {
  const s = String(slug ?? "").toLowerCase();
  for (const rule of BOOK_RULES) {
    if (rule.keywords.some((k) => s.includes(k))) return { href: rule.href, title: rule.title };
  }
  return null;
}

export function nearestEssays(slug, live, n = 3) {
  const list = live.filter((e) => e && e.slug && e.slug !== slug);
  const current = live.find((e) => e.slug === slug);
  const section = current?.section;
  const same = section ? list.filter((e) => e.section === section) : [];
  const index = live.findIndex((e) => e.slug === slug);
  const neighbors = [];
  if (index >= 0) {
    for (let step = 1; step < live.length && neighbors.length < n; step++) {
      for (const j of [index + step, index - step]) {
        const e = live[j];
        if (e && e.slug !== slug) neighbors.push(e);
      }
    }
  }
  const out = [];
  const seen = new Set();
  for (const e of [...same, ...neighbors]) {
    if (seen.has(e.slug)) continue;
    seen.add(e.slug);
    out.push(e);
    if (out.length === n) break;
  }
  return out;
}

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function relatedHtml(slug, live) {
  const essays = nearestEssays(slug, live, 3);
  const book = bookForSlug(slug);
  if (!essays.length && !book) return "";
  const items = [
    ...essays.map((e) => `<li><a href="/writing/${esc(e.slug)}">${esc(e.title)}</a></li>`),
    ...(book ? [`<li><a href="${esc(book.href)}">${esc(book.title)}</a></li>`] : []),
  ];
  return `<nav class="pre-related" aria-label="Related reading"><h2>Related reading</h2><ul>\n${items.join("\n")}\n</ul></nav>`;
}
