/**
 * The order of the creeds and confessions (client/public/creeds/documents-index.json):
 * by group, in the order below, then oldest first inside a group. The list at
 * /resources/creeds and the previous and next at the foot of a document both
 * read it here, so a reader who turns from one document to the next walks the
 * list as the list shows it.
 */
export interface CreedEntry {
  slug: string;
  title: string;
  blurb: string;
  group: string;
  date: string;
}

export const isCreedIndex = (x: unknown): x is { documents: CreedEntry[] } => !!x && Array.isArray((x as { documents?: unknown }).documents);

/** The groups, in the order the library shows them; a group not named here follows, by name. */
export const CREED_GROUP_ORDER = ["The Ecumenical Creeds", "Reformation Confessions", "Baptist and Free Church", "The Early Classics", "Modern Confessions"];

/** The first year the manifest's date names ("AD 325 / 381" is 325; "c. AD 200–700" is 200). */
export const yearOf = (date: string) => {
  const m = date.match(/\d{2,4}/);
  return m ? Number(m[0]) : NaN;
};

/** The documents, grouped as the manifest groups them, oldest first. */
export function groupCreeds<T extends CreedEntry>(items: T[]): (readonly [string, T[]])[] {
  const present = Array.from(new Set(items.map((i) => i.group)));
  const order = CREED_GROUP_ORDER.filter((g) => present.includes(g)).concat(present.filter((g) => !CREED_GROUP_ORDER.includes(g)).sort());
  const byYear = (a: T, b: T) => (yearOf(a.date) || 9999) - (yearOf(b.date) || 9999);
  return order.map((g) => [g, items.filter((i) => i.group === g).sort(byYear)] as const);
}

/** The documents on either side of one, in the library's own order. */
export function creedTurn<T extends CreedEntry>(items: T[], slug: string): { prev: T | null; next: T | null } {
  const flat = groupCreeds(items).flatMap(([, entries]) => entries);
  const at = flat.findIndex((d) => d.slug === slug);
  if (at < 0) return { prev: null, next: null };
  return { prev: flat[at - 1] ?? null, next: flat[at + 1] ?? null };
}
