/**
 * The films on each book of the Bible: "Films on John" on a book's page
 * (pages/study-bible/BookFront.tsx) and in the film library
 * (/study/films?book=john).
 *
 * No film is typed against a book. client/public/index/book-films.json is
 * written with the passage index (scripts/lib/passage-index.mjs,
 * renderBookFilms; drift-checked in CI): for every book, the live narrated
 * films a chapter of it already offers, the film made for the whole book
 * first. A book with none has an empty list and shows nothing.
 */
import { fetchJson } from "./fetch-json";

export interface BookFilms {
  /** The book's name, as books.json has it. */
  name: string;
  /** The film made for the whole book, where there is one. */
  own?: string;
  /** Narrated film slugs, the book's own film first. */
  films: string[];
}
export type BookFilmsIndex = Record<string, BookFilms>;

export const BOOK_FILMS_URL = "/index/book-films.json";

export const isBookFilmsIndex = (x: unknown): x is BookFilmsIndex =>
  !!x &&
  typeof x === "object" &&
  !Array.isArray(x) &&
  Object.values(x).every((b) => !!b && typeof b === "object" && typeof (b as BookFilms).name === "string" && Array.isArray((b as BookFilms).films) && (b as BookFilms).films.every((s) => typeof s === "string"));

let cache: Promise<BookFilmsIndex> | null = null;

/** The one small file, fetched once however many pages ask; a failure is not kept, so a later visit tries again. */
export function loadBookFilms(): Promise<BookFilmsIndex> {
  cache ??= fetchJson(BOOK_FILMS_URL, isBookFilmsIndex).catch((err) => {
    cache = null;
    throw err;
  });
  return cache;
}

/** For tests: forget what was fetched. */
export const forgetBookFilms = () => {
  cache = null;
};
