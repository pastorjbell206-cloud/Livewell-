/**
 * film-series.mjs: which series a narrated film belongs to, and how long it is.
 *
 * The one place the rule lives. scripts/build-narrated-films.mjs applies it to
 * every live film and writes the answer into
 * client/src/data/narrated-film-library.json, which the film library
 * (/study/films), the film block's previous and next, and the prerendered
 * page all read. No film is named here: a film's series comes from its own
 * data, in this order.
 *
 *   1. `series` in the film's own film/<slug>/script.json, when it has one.
 *   2. Its group in the Bible Explorer's index (client/public/explorer/
 *      index.json), for a film that is an Explorer film.
 *   3. Its slug's prefix: apol-, doc-, hist-.
 *   4. The page it sits on.
 *   5. Otherwise "Big ideas".
 *
 * client/src/lib/filmLibrary.test.ts holds the rule to the live films.
 */

/** The series, in the order the library shows them. */
export const SERIES = [
  { id: "story", name: "The Bible's story", line: "The whole Bible from beginning to end." },
  { id: "books", name: "Books of the Bible", line: "One book at a time: what it is, how it is laid out, what to watch for, and where to start." },
  { id: "believe", name: "What Christians believe", line: "What Christians everywhere confess, and where the Bible says it." },
  { id: "questions", name: "Hard questions", line: "Honest questions people ask, answered from the Bible." },
  { id: "reliable", name: "Is the Bible reliable?", line: "How the Bible was written, copied, chosen and translated, with each objection at full strength." },
  { id: "ideas", name: "Big ideas", line: "Themes that run from the first page to the last." },
  { id: "stories", name: "Stories and verses", line: "Stories told as the text tells them, and well-known verses read in their own chapters." },
  { id: "history", name: "Church history", line: "The church's story, from the apostles to today." },
];

const IDS = new Set(SERIES.map((s) => s.id));

/** The Explorer's groups (index.json, filmGroups), each in its series. */
export const GROUP_SERIES = {
  story: "story",
  stories: "stories",
  verses: "stories",
  books: "books",
  ideas: "ideas",
  beliefs: "believe",
  questions: "questions",
};

const PREFIX_SERIES = [
  ["apol-", "reliable"],
  ["doc-", "believe"],
  ["hist-", "history"],
];

/** Pages, by where they sit. `=` is the page itself, otherwise the page and everything under it. */
const PAGE_SERIES = [
  ["/questions", "reliable"],
  ["/skeptics", "reliable"],
  ["/answers", "reliable"],
  ["/study/bible/doctrines", "believe"],
  ["/theology/history", "history"],
  ["=/study", "story"],
];

const under = (page, root) => page === root || page.startsWith(`${root}/`);

/**
 * A film's series id.
 * @param {{ slug: string, page: string, series?: string, group?: string }} film
 *   `series` is the film's own script.json field; `group` its Explorer group.
 * @param {Set<string>} [books] the Study Bible's book slugs (client/public/bible/books.json)
 */
export function seriesOf(film, books = new Set()) {
  if (film.series) {
    if (!IDS.has(film.series)) throw new Error(`${film.slug}: unknown series "${film.series}"`);
    return film.series;
  }
  if (film.group) {
    const s = GROUP_SERIES[film.group];
    if (!s) throw new Error(`${film.slug}: the Explorer group "${film.group}" has no series (scripts/lib/film-series.mjs)`);
    return s;
  }
  for (const [prefix, s] of PREFIX_SERIES) if (film.slug.startsWith(prefix)) return s;
  for (const [root, s] of PAGE_SERIES) {
    if (root.startsWith("=") ? film.page === root.slice(1) : under(film.page, root)) return s;
  }
  // a page about one book of the Bible (a book study, a book's own page)
  if (books.has(film.page.split("/").pop())) return "books";
  return "ideas";
}

/** The three lengths the library filters by. */
export const LENGTHS = [
  { id: "short", name: "Under 2 min" },
  { id: "medium", name: "2 to 4 min" },
  { id: "long", name: "Over 4 min" },
];

/** Which length a film of this many seconds is. */
export function lengthOf(seconds) {
  return seconds < 120 ? "short" : seconds <= 240 ? "medium" : "long";
}

/**
 * Whether a page is one of the site's care pages (data/sensitive-pages.json):
 * a film block there offers no further films.
 */
export function isCarePage(page, sensitive) {
  const [, room, slug] = page.split("/");
  if (!slug) return false;
  if (room === "studyguides") return sensitive.studyguides.includes(slug);
  if (room === "life") return sensitive.life.includes(slug);
  if (room === "how-tos") return Object.hasOwn(sensitive.howtos, slug);
  if (room === "wisdom") return Object.hasOwn(sensitive.wisdom.lead, slug) || Object.hasOwn(sensitive.wisdom.end, slug);
  return false;
}
