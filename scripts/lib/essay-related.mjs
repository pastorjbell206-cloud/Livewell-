/**
 * The ways on from a prerendered essay: its next essay and two neighbours, the
 * page that goes deeper, and the book when the essay is on a book's own
 * subject. Read from client/src/data/essay-next.json (scripts/build-essay-next.mjs),
 * the same file the page reads (components/RelatedEssays.tsx).
 */
import NEXT from "../../client/src/data/essay-next.json" with { type: "json" };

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
  const chosen = NEXT.essays[slug]?.next;
  const out = [];
  const seen = new Set();
  for (const e of [...list.filter((x) => x.slug === chosen), ...same, ...neighbors]) {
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
  const way = NEXT.essays[slug] ?? NEXT.sections[live.find((e) => e.slug === slug)?.section];
  if (!essays.length && !way) return "";
  const items = [
    ...essays.map((e) => `<li><a href="/writing/${esc(e.slug)}">${esc(e.title)}</a></li>`),
    ...[way?.deeper, way?.book].filter(Boolean).map((x) => `<li><a href="${esc(x.href)}">${esc(x.title)}</a></li>`),
  ];
  return `<nav class="pre-related" aria-label="Related reading"><h2>Related reading</h2><ul>\n${items.join("\n")}\n</ul></nav>`;
}
