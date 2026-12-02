/**
 * film-posters.mjs: a 960-pixel copy of each film's player poster.
 *
 * The player shows a film's poster before play. The poster is 1920 by 1080,
 * and a phone draws it about 360 pixels wide, so the store holds a copy half
 * as wide beside it and the player's picture offers both (srcset):
 *
 *   films/<slug>-poster-960.jpg     from film/out/<slug>-poster.jpg
 *   remakes/<slug>-poster-960.jpg   from film/out/remakes/<slug>-poster.jpg
 *
 * Only pictures wider than tall have one: a Short's cover and a tall remade
 * film's poster are 720 or 1080 wide and drawn up to 360 wide, so the full
 * picture is already the right size for them.
 *
 * film/tools/make-posters-960.mjs makes them (film/out/posters-960/, not in
 * git); scripts/publish-posters-960.mjs uploads them and writes the list of
 * those the store really holds, client/src/data/film-posters-960.json. The
 * player offers the smaller copy only when that list names it
 * (client/src/lib/filmThumbs.ts), so nothing changes before an upload.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

import { HOST, ROOT } from "./film-thumbs.mjs";

export { HOST, ROOT };
export const POSTER_WIDTH = 960;
export const POSTER_MANIFEST = "client/src/data/film-posters-960.json";
export const POSTER_DIR = path.join(ROOT, "film/out/posters-960");
export const POSTER_KINDS = ["films", "remakes"];

const QUALITY = 78;
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

/** Where a copy sits in the store, and on this machine once made. */
export const posterPath = (kind, id) => `${kind}/${id}-poster-${POSTER_WIDTH}.jpg`;
export const posterFile = (kind, id) => path.join(POSTER_DIR, posterPath(kind, id));
/** The full poster a copy is cut from, under the folder that holds the films' output. */
export const posterSource = (kind, id, out = path.join(ROOT, "film/out")) => (kind === "films" ? path.join(out, `${id}-poster.jpg`) : path.join(out, "remakes", `${id}-poster.jpg`));

/** Every film whose player poster is wider than tall: [{ kind, id }], from the committed data. */
export function listedPosters() {
  return [
    ...read("scripts/narrated-films-live.json").map((id) => ({ kind: "films", id })),
    ...read("client/src/data/remakes.json").remakes.filter((r) => !r.vertical).map((r) => ({ kind: "remakes", id: r.slug })),
  ];
}

/** Cut one copy with macOS `sips`. */
export function cutPoster(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  execFileSync("sips", ["--resampleWidth", String(POSTER_WIDTH), "-s", "format", "jpeg", "-s", "formatOptions", String(QUALITY), from, "--out", to], { stdio: ["ignore", "ignore", "pipe"] });
}

/** The text of the list: the copies the store holds, in the site's own order. */
export function renderPosterManifest(have) {
  const order = listedPosters();
  const out = { host: HOST, width: POSTER_WIDTH };
  for (const k of POSTER_KINDS) {
    const set = new Set(have[k] ?? []);
    out[k] = order.filter((c) => c.kind === k && set.has(c.id)).map((c) => c.id);
  }
  return JSON.stringify(out, null, 1) + "\n";
}

/** Write the list. Returns whether the file changed. */
export function writePosterManifest(have) {
  const text = renderPosterManifest(have);
  const full = path.join(ROOT, POSTER_MANIFEST);
  if (fs.existsSync(full) && fs.readFileSync(full, "utf8") === text) return false;
  fs.writeFileSync(full, text);
  return true;
}
