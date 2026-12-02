/**
 * The small pictures the film cards show. A card draws its picture about 300
 * pixels wide, so it asks for a small copy of the poster (480 wide, or 360
 * for a tall one) where the site's video store holds one, and for the full
 * poster where it does not.
 *
 * Which small pictures exist is never guessed: client/src/data/film-thumbs.json
 * is written by scripts/publish-thumbs.mjs (and by
 * scripts/publish-narrated-films.mjs for a new film) from what the store
 * answered for. An empty list means every card shows its full poster, as
 * before. The player's own poster is always the full picture.
 */
import data from "@/data/film-thumbs.json";
import mid from "@/data/film-posters-960.json";

export type ThumbKind = "films" | "shorts" | "remakes";

const HAVE: Record<ThumbKind, Set<string>> = {
  films: new Set((data as { films: string[] }).films),
  shorts: new Set((data as { shorts: string[] }).shorts),
  remakes: new Set((data as { remakes: string[] }).remakes),
};

export const hasThumb = (kind: ThumbKind, id: string): boolean => HAVE[kind].has(id);

export interface CardPicture {
  src: string;
  width: number;
  height: number;
}

/**
 * A card's picture: the thumbnail beside `full` in the store when there is
 * one (…-poster.jpg or …-cover.jpg becomes …-thumb.jpg), else `full`. The
 * width and height are the picture's own shape, so the card keeps its place
 * while the picture arrives.
 */
export function cardPicture(kind: ThumbKind, id: string, full: string, tall = false): CardPicture {
  const size = tall ? { width: 360, height: 640 } : { width: 480, height: 270 };
  return { src: hasThumb(kind, id) ? full.replace(/-(poster|cover)\.jpg$/, "-thumb.jpg") : full, ...size };
}

/* ── The player's poster, half as wide ───────────────────────────────── */

const MID = mid as { width: number; films: string[]; remakes: string[] };
const MID_HAVE: Record<"films" | "remakes", Set<string>> = { films: new Set(MID.films), remakes: new Set(MID.remakes) };

export interface PosterSet {
  srcSet: string;
  sizes: string;
}

/**
 * What the player's poster picture offers beside its full 1920 picture: the
 * copy half as wide, where the store holds one
 * (client/src/data/film-posters-960.json, written by
 * scripts/publish-posters-960.mjs from what the store answered for). A phone
 * then loads the smaller picture. Undefined when there is no copy, and for a
 * Short (its cover is already the right size): the full poster, as before.
 */
export function posterSet(kind: ThumbKind, id: string, full: string): PosterSet | undefined {
  if (kind === "shorts" || !MID_HAVE[kind].has(id) || !/-poster\.jpg$/.test(full)) return undefined;
  return {
    srcSet: `${full.replace(/-poster\.jpg$/, `-poster-${MID.width}.jpg`)} ${MID.width}w, ${full} 1920w`,
    // the player is as wide as the page's column, which is never wider than this on a large screen
    sizes: "(min-width: 1000px) 960px, 100vw",
  };
}
