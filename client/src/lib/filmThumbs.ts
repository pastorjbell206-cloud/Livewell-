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
