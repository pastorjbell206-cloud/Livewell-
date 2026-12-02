/**
 * film-thumbs.mjs: the small pictures the film cards show.
 *
 * A card in the film library draws a picture about 300 pixels wide; the
 * film's own poster is 1920 by 1080 (a Short's cover 1080 by 1920). So each
 * picture has a small copy beside it in the site's video store:
 *
 *   films/<slug>-thumb.jpg     480 wide   from film/out/<slug>-poster.jpg
 *   shorts/<id>-thumb.jpg      360 wide   from the Short's own cover
 *   remakes/<slug>-thumb.jpg   480 wide   from film/out/remakes/<slug>-poster.jpg
 *                              (360 for a film taller than wide)
 *
 * film/tools/make-thumbs.mjs makes them (film/out/thumbs-site/, not in git);
 * scripts/publish-thumbs.mjs uploads them and writes the list of those the
 * store really holds, client/src/data/film-thumbs.json. A card asks for the
 * small picture only when that list names it (client/src/lib/filmThumbs.ts),
 * and for the full poster otherwise, so nothing breaks before an upload.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const HOST = "https://6tank2ikr2l6p1eo.public.blob.vercel-storage.com";
export const MANIFEST = "client/src/data/film-thumbs.json";
export const THUMB_DIR = path.join(ROOT, "film/out/thumbs-site");
export const KINDS = ["films", "shorts", "remakes"];
export const WIDE = 480;
export const TALL = 360;

const QUALITY = 70;

/** Cut one thumbnail with macOS `sips` (no image library is installed here). */
export function cutThumb(from, to, width) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  execFileSync("sips", ["--resampleWidth", String(width), "-s", "format", "jpeg", "-s", "formatOptions", String(QUALITY), from, "--out", to], { stdio: ["ignore", "ignore", "pipe"] });
}

const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

/** Where a thumbnail sits in the store, and on this machine once made. */
export const thumbPath = (kind, id) => `${kind}/${id}-thumb.jpg`;
export const thumbFile = (kind, id) => path.join(THUMB_DIR, thumbPath(kind, id));

/** Everything the site lists that has a card: [{ kind, id }]. Read from the committed data, so a held Short is never among them. */
export function listedCards() {
  return [
    ...read("scripts/narrated-films-live.json").map((id) => ({ kind: "films", id })),
    ...read("client/src/data/shorts.json").shorts.map((s) => ({ kind: "shorts", id: s.id })),
    ...read("client/src/data/remakes.json").remakes.map((r) => ({ kind: "remakes", id: r.slug })),
  ];
}

export function readManifest() {
  const m = fs.existsSync(path.join(ROOT, MANIFEST)) ? read(MANIFEST) : {};
  return Object.fromEntries(KINDS.map((k) => [k, Array.isArray(m[k]) ? m[k] : []]));
}

/** Write the list of thumbnails the store holds, in the site's own order. Returns whether the file changed. */
export function writeManifest(have) {
  const order = listedCards();
  const out = { host: HOST };
  for (const k of KINDS) {
    const set = new Set(have[k] ?? []);
    out[k] = order.filter((c) => c.kind === k && set.has(c.id)).map((c) => c.id);
  }
  const text = JSON.stringify(out, null, 1) + "\n";
  const full = path.join(ROOT, MANIFEST);
  if (fs.existsSync(full) && fs.readFileSync(full, "utf8") === text) return false;
  fs.writeFileSync(full, text);
  return true;
}

/** What the store holds of a file: its length, or -1. */
export async function inStore(to) {
  try {
    const r = await fetch(`${HOST}/${to}`, { method: "HEAD" });
    return r.status === 200 ? Number(r.headers.get("content-length")) : -1;
  } catch {
    return -1;
  }
}
