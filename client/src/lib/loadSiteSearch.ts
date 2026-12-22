/**
 * The same search corpus the header's /search page ranks: the static
 * libraries, search-index.json, rewritten essays, and the tools. Cmd+K and
 * /search must not invent two answers to one query.
 */
import { LIBRARY_SOURCES, type LibrarySource } from "@/lib/catalog";
import { ESSAY_OVERRIDES } from "@/lib/essayOverrides.generated";
import { isPublicEssay } from "@/lib/shelf";
import { essayEntries, indexEntries, libraryEntries, type SearchEntry } from "@/lib/siteSearch";
import { TOOLS, foldedInto } from "@/lib/toolsList";

const TOOL_ENTRIES: SearchEntry[] = TOOLS.map((t) => ({
  title: t.name,
  blurb: t.job,
  keywords: [t.id.replace(/-/g, " "), ...foldedInto(t.id).map((f) => f.name)].join(" "),
  facet: "Tool",
  sourceLabel: "Tools",
  href: t.href,
  indexHref: "/tools",
}));

const ESSAY_ENTRIES: SearchEntry[] = essayEntries(ESSAY_OVERRIDES, (slug) => isPublicEssay(slug));

async function fetchEntries(url: string, read: (data: unknown) => SearchEntry[]): Promise<SearchEntry[]> {
  try {
    const res = await fetch(url);
    return res.ok ? read(await res.json()) : [];
  } catch {
    return [];
  }
}

const fetchLibrarySource = (source: LibrarySource) => fetchEntries(source.url, (data) => libraryEntries(source, data));

let cached: Promise<SearchEntry[]> | null = null;

/** Load once per sitting; a failed load is forgotten so the next open tries again. */
export function loadSiteSearchEntries(): Promise<SearchEntry[]> {
  cached ??= Promise.all([...LIBRARY_SOURCES.map(fetchLibrarySource), fetchEntries("/search-index.json", indexEntries)])
    .then((lists) => [...ESSAY_ENTRIES, ...lists.flat(), ...TOOL_ENTRIES])
    .catch((err: unknown) => {
      cached = null;
      throw err;
    });
  return cached;
}

/** Ranked hits grouped by source, groups in the order their best hit appears. */
export function groupSearchHits(hits: SearchEntry[], cap = 24): { label: string; items: SearchEntry[] }[] {
  const groups: { label: string; items: SearchEntry[] }[] = [];
  const at = new Map<string, number>();
  for (const hit of hits.slice(0, cap)) {
    const label = hit.sourceLabel || "Pages";
    const i = at.get(label);
    if (i === undefined) {
      at.set(label, groups.length);
      groups.push({ label, items: [hit] });
    } else {
      groups[i].items.push(hit);
    }
  }
  return groups;
}
