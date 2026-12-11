/**
 * The decision, with no filesystem. The edge middleware and the local
 * server both use this. The path set is built by scripts/lib/slug-guard.mjs.
 */

/** Prefixes whose children are fully listed. A deeper path must be in the set. */
export const GUARDED_PREFIXES = [
  "/writing/",
  "/books/",
  "/answers/",
  "/wisdom/",
  "/how-tos/",
  "/studyguides/",
  "/help/",
  "/plans/",
  "/topics/",
  "/pathways/",
  "/life/",
  "/family/devotions/",
  "/theology/doctrine/",
  "/theology/history/",
  "/tracks/",
  "/questions/",
  "/study/bible/",
  "/study/explorer/",
  "/study/films/watch/",
  "/academy/",
  "/group-guide/",
  "/reading-paths/",
  "/resources/context/",
  "/resources/creeds/",
  "/nation/",
  "/compare/",
  "/preview/",
  "/study/word/",
];

// Admin ids are rows in the database, not a content index. A certificate
// name is whatever the reader types. Neither is a closed set of slugs.
const FAIL_OPEN = [/^\/admin(?:\/|$)/, /^\/academy\/certificate(?:\/|$)/];

export function normalizePath(pathname) {
  const pathOnly = String(pathname ?? "/").split("?")[0].split("#")[0];
  if (pathOnly.length > 1 && pathOnly.endsWith("/")) return pathOnly.replace(/\/+$/, "");
  return pathOnly || "/";
}

/**
 * True when this address is a slug the indexes do not have.
 * A known page, a file, and the fail-open prefixes are false.
 */
export function isUnknownSlug(pathname, known) {
  const path = normalizePath(pathname);
  if (known.has(path)) return false;
  if (FAIL_OPEN.some((re) => re.test(path))) return false;
  if (/\.[a-z0-9]{2,5}$/i.test(path)) return false;
  return GUARDED_PREFIXES.some((prefix) => path.startsWith(prefix));
}
