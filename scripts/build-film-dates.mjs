#!/usr/bin/env node
/**
 * The day each hosted film first appeared on the site, for the uploadDate in
 * its structured data and for the films' sitemap. A date is never typed or
 * guessed: it is the time of the first commit on main whose committed list
 * (narrated-films.json, shorts.json, remakes.json) names the film, which is
 * the change that put it on the site.
 *
 *   node scripts/build-film-dates.mjs           write client/src/data/film-dates.json
 *   node scripts/build-film-dates.mjs --check   every listed film has a date (a content gate)
 *
 * Writing needs the project's history (`git fetch --unshallow --filter=blob:none
 * origin main` in a shallow clone). A film not on main yet takes the time of
 * this run; run it in the pull request that adds the film. A date already in
 * the file is kept, so a rerun never moves one.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "client/src/data/film-dates.json");
const LISTS = [
  { kind: "films", file: "client/src/data/narrated-films.json", ids: (d) => (d.films ?? []).map((f) => f.slug) },
  { kind: "shorts", file: "client/src/data/shorts.json", ids: (d) => (d.shorts ?? []).map((f) => f.id) },
  { kind: "remakes", file: "client/src/data/remakes.json", ids: (d) => (d.remakes ?? []).map((f) => f.slug) },
];
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};

if (process.argv.includes("--check")) {
  const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
  const bad = LISTS.flatMap(({ kind, file, ids }) => {
    const want = ids(read(file));
    const have = old[kind] ?? {};
    return [
      ...want.filter((id) => !ISO.test(have[id] ?? "") || Date.parse(have[id]) > Date.now() + 864e5).map((id) => `${kind}: ${id} has no date`),
      ...Object.keys(have).filter((id) => !want.includes(id)).map((id) => `${kind}: ${id} is dated but no longer listed`),
    ];
  });
  if (bad.length) {
    console.error(`[film-dates] ${bad.length} to fix; run node scripts/build-film-dates.mjs\n  ${bad.slice(0, 20).join("\n  ")}`);
    process.exit(1);
  }
  console.log(`[film-dates] every hosted film has the day it went on the site`);
  process.exit(0);
}

const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
const need = LISTS.some(({ kind, file, ids }) => ids(read(file)).some((id) => !old[kind]?.[id]));
if (need && git("rev-parse", "--is-shallow-repository").trim() === "true") {
  console.error("[film-dates] this clone is shallow. First: git fetch --unshallow --filter=blob:none origin main");
  process.exit(1);
}
const iso = (s) => new Date(s).toISOString().replace(/\.\d+Z$/, "Z");
const now = iso(Date.now());
const out = {
  $comment: "The day each hosted film first appeared on the site: the first commit on main that lists it. Written by scripts/build-film-dates.mjs; never typed.",
};
for (const { kind, file, ids } of LISTS) {
  const first = new Map();
  if (ids(read(file)).some((id) => !old[kind]?.[id])) {
    const log = git("log", "--first-parent", "--reverse", "--format=%H %cI", "origin/main", "--", file).trim().split("\n").filter(Boolean);
    for (const row of log) {
      const [sha, at] = row.split(" ");
      let d;
      try { d = JSON.parse(git("show", `${sha}:${file}`)); } catch { continue; }
      for (const id of ids(d)) if (!first.has(id)) first.set(id, iso(at));
    }
  }
  out[kind] = Object.fromEntries(ids(read(file)).sort().map((id) => [id, old[kind]?.[id] ?? first.get(id) ?? now]));
}
fs.writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
for (const { kind } of LISTS) {
  const v = Object.values(out[kind]).sort();
  console.log(`[film-dates] ${kind}: ${v.length}, ${v[0]?.slice(0, 10)} to ${v.at(-1)?.slice(0, 10)}`);
}
