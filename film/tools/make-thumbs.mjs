// Small pictures for the film cards on the site (scripts/lib/film-thumbs.mjs says why and where).
// Run from the repo root:  node film/tools/make-thumbs.mjs [--force] [slug-or-id ...]
// Reads film/out/<slug>-poster.jpg, film/out/remakes/<slug>-poster.jpg and each Short's cover in the
// videos' folder (scripts/lib/shorts-source.mjs; never written to). Writes film/out/thumbs-site/, which
// is not in git. A picture already made from the same poster is left alone. Uses macOS `sips`.
import fs from "node:fs";
import path from "node:path";
import { ROOT, TALL, THUMB_DIR, WIDE, cutThumb, listedCards, thumbFile } from "../../scripts/lib/film-thumbs.mjs";
import { isHeld, readShorts, sourceExists } from "../../scripts/lib/shorts-source.mjs";

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const only = new Set(args.filter((a) => !a.startsWith("--")));

const covers = sourceExists() ? new Map(readShorts().shorts.map((s) => [s.id, s.cover])) : null;
const remakes = JSON.parse(fs.readFileSync(path.join(ROOT, "client/src/data/remakes.json"), "utf8")).remakes;
const tallRemake = new Set(remakes.filter((r) => r.vertical).map((r) => r.slug));

/** The full picture a card's thumbnail is cut from, and how wide the thumbnail is. */
function source({ kind, id }) {
  if (kind === "films") return { from: path.join(ROOT, "film/out", `${id}-poster.jpg`), width: WIDE };
  if (kind === "remakes") return { from: path.join(ROOT, "film/out/remakes", `${id}-poster.jpg`), width: tallRemake.has(id) ? TALL : WIDE };
  return { from: covers?.get(id) ?? "", width: TALL };
}

let made = 0;
let kept = 0;
let bytes = 0;
const missing = [];
for (const card of listedCards()) {
  if (only.size && !only.has(card.id)) continue;
  if (card.kind === "shorts" && isHeld(card.id)) continue;
  const { from, width } = source(card);
  const to = thumbFile(card.kind, card.id);
  if (!from || !fs.existsSync(from)) {
    missing.push(`${card.kind}/${card.id}`);
    continue;
  }
  if (!FORCE && fs.existsSync(to) && fs.statSync(to).mtimeMs >= fs.statSync(from).mtimeMs) kept++;
  else {
    cutThumb(from, to, width);
    made++;
  }
  bytes += fs.statSync(to).size;
}
for (const id of only) if (!listedCards().some((c) => c.id === id)) missing.push(`${id} (not a film, Short or remade film the site lists)`);

console.log(`${made} thumbnails made, ${kept} already current, ${(bytes / 1e6).toFixed(2)} MB in ${path.relative(ROOT, THUMB_DIR)}/`);
if (missing.length) {
  console.log(`no picture to cut from (${missing.length}):\n  ${missing.join("\n  ")}`);
  if (!sourceExists()) console.log("The videos' folder is not on this machine, so no Short's cover could be read.");
  process.exit(1);
}
