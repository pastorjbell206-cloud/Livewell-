// A 960-pixel copy of each film's player poster (scripts/lib/film-posters.mjs says why and where).
// Run from the repo root:  node film/tools/make-posters-960.mjs [--force] [--from <folder>] [slug ...]
// Reads film/out/<slug>-poster.jpg and film/out/remakes/<slug>-poster.jpg (or the same under --from,
// never written to). Writes film/out/posters-960/, which is not in git. A copy already made from the
// same poster is left alone. Uses macOS `sips`.
import fs from "node:fs";
import path from "node:path";
import { POSTER_DIR, ROOT, cutPoster, listedPosters, posterFile, posterSource } from "../../scripts/lib/film-posters.mjs";

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const fromAt = args.indexOf("--from");
const FROM = fromAt >= 0 ? path.resolve(args[fromAt + 1] ?? "") : path.join(ROOT, "film/out");
const only = new Set(args.filter((a, i) => !a.startsWith("--") && (fromAt < 0 || i !== fromAt + 1)));

const all = listedPosters();
let made = 0;
let kept = 0;
let bytes = 0;
const missing = [];
for (const card of all) {
  if (only.size && !only.has(card.id)) continue;
  const from = posterSource(card.kind, card.id, FROM);
  const to = posterFile(card.kind, card.id);
  if (!fs.existsSync(from)) {
    missing.push(`${card.kind}/${card.id}`);
    continue;
  }
  if (!FORCE && fs.existsSync(to) && fs.statSync(to).mtimeMs >= fs.statSync(from).mtimeMs) kept++;
  else {
    cutPoster(from, to);
    made++;
  }
  bytes += fs.statSync(to).size;
}
for (const id of only) if (!all.some((c) => c.id === id)) missing.push(`${id} (not a film or wide remade film the site lists)`);

console.log(`${made} posters made at 960 wide, ${kept} already current, ${(bytes / 1e6).toFixed(2)} MB in ${path.relative(ROOT, POSTER_DIR)}/`);
if (missing.length) {
  console.log(`no poster to cut from (${missing.length}):\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
