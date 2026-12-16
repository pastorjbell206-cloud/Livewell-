/**
 * LiveWell Bible Films (James's master directive, 2026-12-16): longer
 * teaching films, each built from a research dossier, in a numbered
 * collection. The study notes under a film are data/bible-films.json; the
 * film itself is an ordinary narrated film, shown by NarratedFilm at the
 * film's own page address, so it joins the film library, captions and
 * follow-along like every other film. A film not yet live is listed as
 * "In production" and has no page.
 */
import data from "@/data/bible-films.json";
import { hasNarratedFilm } from "@/components/NarratedFilm";

export const BIBLE_FILMS_PATH = "/study/films/bible";

export interface BibleFilm {
  n: number;
  title: string;
  slug: string | null;
  question?: string;
  answer?: string;
  passages?: string[];
  sources?: string[];
  differ?: string;
  questions?: string[];
  ready?: boolean;
}

export const COLLECTION: string = data.collection;
export const BIBLE_FILMS: BibleFilm[] = data.films as BibleFilm[];

export const bibleFilmHref = (slug: string) => `${BIBLE_FILMS_PATH}/${slug}`;

/** Live only when its notes are written and the film itself is live at its address. */
export function isLive(f: BibleFilm): f is BibleFilm & { slug: string } {
  return Boolean(f.slug && f.ready && hasNarratedFilm(bibleFilmHref(f.slug)));
}

export function bibleFilmBySlug(slug: string | undefined): (BibleFilm & { slug: string }) | null {
  const f = BIBLE_FILMS.find((x) => x.slug === slug);
  return f && isLive(f) ? f : null;
}
