/**
 * Which dynamic addresses exist.
 *
 * #703 made an unknown first segment a real 404. A known first segment
 * still served the app shell for any slug, so /writing/no-such-essay and
 * /books/no-such-book answered 200. This is the closed set of slugs the
 * content indexes and the route table already know. A path under one of
 * these prefixes that is not in the set is a 404. The same answer for a
 * browser and for Googlebot.
 *
 * Fail open, on purpose: /admin (database ids) and /academy/certificate
 * (the name is whatever the reader types). Every other dynamic family,
 * including /topics and /study/word, is closed.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadSiteRoutes } from "./site-routes.mjs";
import { allQuestionPaths } from "./questions.mjs";
import { isUnknownSlug as decide, normalizePath } from "./slug-guard-core.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const KNOWN_PATHS_FILE = path.join(ROOT, "client/public/known-paths.json");
export { normalizePath };

function readJson(rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) return null;
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function bookSlugs() {
  const src = fs.readFileSync(path.join(ROOT, "client/src/lib/bookShelf.ts"), "utf8");
  return [...src.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
}

function expandPattern(pattern, slugs) {
  const token = pattern.match(/:([A-Za-z]+)/);
  if (!token) return [];
  const out = [];
  for (const slug of slugs) out.push(pattern.replace(token[0], slug));
  return out;
}

/** Every address the indexes and the route table name. Sorted, unique. */
export function collectKnownPaths() {
  const { literal, sources, books } = loadSiteRoutes();
  const paths = new Set(literal);

  for (const [pattern, set] of Object.entries(sources)) {
    if (!set || set.size === 0) continue;
    for (const href of expandPattern(pattern, set)) paths.add(href);
  }
  for (const [book, chapters] of books) {
    paths.add(`/study/bible/${book}`);
    const n = Number(chapters) || 0;
    for (let i = 1; i <= n; i++) paths.add(`/study/bible/${book}/${i}`);
  }
  for (const q of allQuestionPaths()) paths.add(q.path);
  for (const slug of bookSlugs()) paths.add(`/books/${slug}`);

  const tracks = readJson("client/public/tracks/index.json");
  for (const t of tracks?.tracks ?? []) {
    paths.add(`/tracks/${t.slug}`);
    paths.add(`/tracks/${t.slug}/print`);
    if (t.leader) paths.add(`/tracks/${t.slug}/leader`);
    for (const s of t.sessions ?? []) paths.add(`/tracks/${t.slug}/${s.n}`);
  }

  const programs = readJson("client/public/academy/programs.json");
  for (const p of programs?.programs ?? []) if (p.slug) paths.add(`/academy/${p.slug}`);

  const remakes = readJson("client/src/data/remakes.json");
  for (const f of remakes?.remakes ?? []) if (f.slug) paths.add(`/study/films/watch/${f.slug}`);

  const words = readJson("client/public/bible/words/index.json");
  for (const bucket of words?.buckets ?? []) {
    const file = readJson(`client/public/bible/words/occ/${bucket}.json`);
    if (file && typeof file === "object") for (const strong of Object.keys(file)) paths.add(`/study/word/${strong}`);
  }

  const disciplines = fs.readFileSync(path.join(ROOT, "client/src/pages/preview/disciplines.ts"), "utf8");
  const block = disciplines.slice(disciplines.indexOf("export const DISCIPLINES"));
  for (const match of block.matchAll(/id:\s*"([a-z-]+)"/g)) paths.add(`/preview/explore/${match[1]}`);

  const nation = readJson("client/public/nation/index.json");
  const nationList = Array.isArray(nation) ? nation : nation?.essays || nation?.pages || [];
  for (const e of nationList) {
    const slug = e.slug || e.id;
    if (slug) paths.add(`/nation/${slug}`);
  }

  return [...paths].filter(Boolean).sort();
}

export function loadKnownPaths() {
  const data = JSON.parse(fs.readFileSync(KNOWN_PATHS_FILE, "utf8"));
  return new Set(data.paths);
}

/** True when this address is a slug the indexes do not have. */
export function isUnknownSlug(pathname, known = loadKnownPaths()) {
  return decide(pathname, known);
}
