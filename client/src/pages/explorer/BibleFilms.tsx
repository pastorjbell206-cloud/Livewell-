/**
 * /study/films: the film library. Every narrated film on the site in one
 * place (James, 2026-12-01: "every narrated film should have a place on the
 * site ... extremely user-friendly"), found by a search of titles and spoken
 * words, by series, or by length. It is the Bible door's first room
 * (lib/siteCatalog.ts; James, 2026-11-25: the films are "the main part of
 * what drops down").
 *
 * No film is typed here. The cards, each film's series and every count come
 * from lib/filmLibrary.ts (the live films' own data, written by
 * scripts/build-narrated-films.mjs). The filter lives in the address
 * (?series=books&length=short&q=grace) so a series can be linked to. A card
 * opens the page its film sits on; nothing plays on this page but the
 * one-minute welcome (pages/home/HomeIntro.tsx), and that only when pressed.
 * What was watched, and where a film was left, is this device's own record
 * (livewell-progress-films-v1).
 *
 * `?book=john` shows "Films on John": the films a chapter of that book
 * already offers, the book's own film first (lib/bookFilms.ts, written with
 * the passage index). A chip above the series names the book and takes the
 * filter off. The list loads only when the address names a book.
 *
 * Two more series sit in the same finder (lib/moreFilms.ts): the one-minute
 * answers, each opening on its question page with the Short ready to play,
 * and the films remade from James's essays and sermons, each with a watch
 * page of its own (RemakeWatch.tsx). Their cards and counts are their own
 * data's (scripts/build-shorts.mjs).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, Check, Search, X } from "lucide-react";
import ApologeticsLink from "@/components/ApologeticsLink";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import InnerHead from "@/components/art/InnerHead";
import HomeIntro from "@/pages/home/HomeIntro";
import { followHash } from "@/lib/followHash";
import { loadBookFilms, type BookFilmsIndex } from "@/lib/bookFilms";
import { DOORS } from "@/lib/siteCatalog";
import {
  FILM_COUNT,
  FILM_LENGTHS,
  FILM_SERIES,
  LIBRARY_PATH,
  clock,
  filmPageHref,
  filmsIn,
  findFilms,
  isFiltered,
  libraryHref,
  loadFilmWords,
  newestFilms,
  filmPicture,
  readFilmProgress,
  readFilter,
  runningTime,
  seriesById,
  spokenLength,
  unfinishedFilms,
  type FilmCard,
  type FilmFilter,
  type FilmProgress,
  type FilmWords,
} from "@/lib/filmLibrary";
import { MORE_SERIES, counted, moreById, moreHref, readMore, unfinishedRemakes, type MoreId } from "@/lib/moreFilms";
import { findRemakes, loadRemakeWords, remakeHref, remakePicture, sourceLine, watchedRemake, type Remake, type RemakeWords } from "@/lib/remakes";
import { SHORT_AREAS, findShorts, loadShortWords, shortHref, shortPicture, shortsInArea, watchedShort, type Short, type ShortWords } from "@/lib/shorts";
import "./film-library.css";

/** How many of a series the open library shows before "See all". */
const SHELF = 4;
const NEWEST = 4;
/** The first films to watch after the welcome: the head of "The Bible's story". */
const FIRST = 3;

/** How many one-minute answers a shelf or a mixed search shows before "See all". */
const TALL_SHELF = 6;

const films = (n: number) => `${n} ${n === 1 ? "film" : "films"}`;
const SHORTS = moreById("shorts")!;
const REMADE = moreById("remakes")!;

/** One one-minute answer: a tall card that opens its question page with the Short ready to play. */
function ShortCard({ short, heard, watched, deep }: { short: Short; heard?: string; watched?: boolean; deep?: boolean }) {
  const href = shortHref(short);
  const Title = deep ? "h4" : "h3";
  return (
    <Link href={href} className="fl-card" onClick={() => followHash(href)} data-short={short.id}>
      <span className="fl-pic fl-pic--tall">
        <img {...shortPicture(short.id)} alt="" loading="lazy" decoding="async" />
        <span className="fl-len" aria-hidden="true">
          {clock(short.seconds)}
        </span>
      </span>
      <Title className="fl-name">{short.hookTitle}</Title>
      <span className="fl-meta">
        <span className="sr-only">{spokenLength(short.seconds)}</span>
        {watched && (
          <span className="fl-seen">
            <Check size={14} strokeWidth={2} aria-hidden="true" /> Watched
          </span>
        )}
      </span>
      {heard && <span className="fl-heard">In the film: “{heard.replace(/^“|”$/g, "")}”</span>}
    </Link>
  );
}

/** One film remade from an essay, a sermon or the book: it opens its own watch page. */
function RemakeCard({ remake, heard, left, watched, deep }: { remake: Remake; heard?: string; left?: number; watched?: boolean; deep?: boolean }) {
  const Title = deep ? "h4" : "h3";
  return (
    <Link href={remakeHref(remake)} className="fl-card" data-remake={remake.slug}>
      <span className={remake.vertical ? "fl-pic fl-pic--fit" : "fl-pic"}>
        <img {...remakePicture(remake)} alt="" loading="lazy" decoding="async" />
        <span className="fl-len" aria-hidden="true">
          {clock(remake.seconds)}
        </span>
        {left !== undefined && <span className="fl-bar" aria-hidden="true" style={{ width: `${Math.min(100, Math.round((left / remake.seconds) * 100))}%` }} />}
      </span>
      <Title className="fl-name">{remake.title}</Title>
      <span className="fl-meta">
        {sourceLine(remake)}
        <span className="sr-only">, {spokenLength(remake.seconds)}</span>
        {left !== undefined && <span className="fl-left">Left at {clock(left)}</span>}
        {watched && left === undefined && (
          <span className="fl-seen">
            <Check size={14} strokeWidth={2} aria-hidden="true" /> Watched
          </span>
        )}
      </span>
      {heard && <span className="fl-heard">In the film: “{heard.replace(/^“|”$/g, "")}”</span>}
    </Link>
  );
}

/** One film. `shelved`: the card sits under its series' own heading, so the series is not said again. */
function Card({ film, heard, left, watched, shelved, deep }: { film: FilmCard; heard?: string; left?: number; watched?: boolean; shelved?: boolean; deep?: boolean }) {
  const href = filmPageHref(film);
  const Title = deep ? "h4" : "h3";
  return (
    <Link href={href} className="fl-card" onClick={() => followHash(href)} data-film={film.slug}>
      <span className="fl-pic">
        <img {...filmPicture(film.slug)} alt="" loading="lazy" decoding="async" />
        <span className="fl-len" aria-hidden="true">
          {clock(film.seconds)}
        </span>
        {left !== undefined && <span className="fl-bar" aria-hidden="true" style={{ width: `${Math.min(100, Math.round((left / film.seconds) * 100))}%` }} />}
      </span>
      <Title className="fl-name">{film.title}</Title>
      {!heard && left === undefined && <span className="fl-desc">{film.line}</span>}
      <span className="fl-meta">
        {!shelved && seriesById(film.series)?.name}
        <span className="sr-only">
          {shelved ? "" : ", "}
          {spokenLength(film.seconds)}
        </span>
        {left !== undefined && <span className="fl-left">Left at {clock(left)}</span>}
        {watched && left === undefined && (
          <span className="fl-seen">
            <Check size={14} strokeWidth={2} aria-hidden="true" /> Watched
          </span>
        )}
      </span>
      {heard && <span className="fl-heard">In the film: “{heard.replace(/^“|”$/g, "")}”</span>}
    </Link>
  );
}

/** `row`: a taste of a longer list, kept to one row on a wide screen. */
function Grid({ children, label, row, tall }: { children: React.ReactNode; label?: string; row?: boolean; tall?: boolean }) {
  return (
    <ul className={`fl-grid${row ? " fl-grid--row" : ""}${tall ? " fl-grid--tall" : ""}`} aria-label={label}>
      {children}
    </ul>
  );
}

export default function BibleFilms() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const inAddress = useMemo(() => readFilter(search), [search]);
  const [q, setQ] = useState(inAddress.q);
  const filter: FilmFilter = { series: inAddress.series, length: inAddress.length, q, book: inAddress.book };
  /** The films on each book: asked for only when the address names a book. undefined while loading, null if it could not be read. */
  const [byBook, setByBook] = useState<BookFilmsIndex | null | undefined>(undefined);
  useEffect(() => {
    if (!inAddress.book) return;
    let on = true;
    loadBookFilms()
      .then((b) => on && setByBook(b))
      .catch(() => on && setByBook(null));
    return () => {
      on = false;
    };
  }, [inAddress.book]);
  /** The book the address names, once it is known to be one. */
  const book = filter.book ? (byBook?.[filter.book] ?? null) : null;
  /** One of the two series that are not narrated films, when the address names it. */
  const more = readMore(search);
  const [words, setWords] = useState<FilmWords | null | undefined>(undefined);
  const [shortWords, setShortWords] = useState<ShortWords | null | undefined>(undefined);
  const [remakeWords, setRemakeWords] = useState<RemakeWords | null | undefined>(undefined);
  const [progress] = useState<FilmProgress>(readFilmProgress);
  const asked = useRef(false);
  const box = useRef<HTMLInputElement>(null);
  const finder = useRef<HTMLElement>(null);

  // On a phone each row of chips is one line that scrolls sideways: keep the chosen chip in sight.
  useEffect(() => {
    finder.current?.querySelectorAll<HTMLElement>('.fl-chip[aria-pressed="true"]').forEach((c) => {
      const row = c.parentElement;
      if (row && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, c.offsetLeft - row.offsetLeft - 16);
    });
  }, [inAddress.series, inAddress.length, inAddress.book, more]);

  /** The spoken words are a large file, so they are fetched only once someone searches. */
  const wantWords = () => {
    if (asked.current) return;
    asked.current = true;
    loadFilmWords()
      .then(setWords)
      .catch(() => setWords(null));
    loadShortWords()
      .then(setShortWords)
      .catch(() => setShortWords(null));
    loadRemakeWords()
      .then(setRemakeWords)
      .catch(() => setRemakeWords(null));
  };
  useEffect(() => {
    if (inAddress.q) wantWords();
    // once, for a search that arrived in the address
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Choosing one of the eight series leaves the other two, and the other way about; length and search carry over. */
  const go = (next: Partial<FilmFilter> & { more?: MoreId | null }) => {
    const to = { ...filter, ...next };
    const m = "more" in next ? next.more : "series" in next ? null : more;
    navigate(m ? moreHref(m, to) : libraryHref(to), { replace: true });
  };
  // The address follows the typing a moment behind it, so it is not rewritten on every key.
  useEffect(() => {
    if (q.trim() === inAddress.q) return;
    const id = window.setTimeout(() => go({}), 350);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const filtered = isFiltered(filter) || Boolean(more);
  const hits = useMemo(() => (more ? [] : findFilms(filter, words, book?.films)), [more, filter.series, filter.length, filter.q, filter.book, book, words]); // eslint-disable-line react-hooks/exhaustive-deps
  // The one-minute answers and the remade films answer a search and a length too, unless one of the eight series is chosen.
  // (Neither is filed against a book of the Bible, so a book filter leaves them out.)
  const shortHits = useMemo(() => (filter.series || filter.book || more === "remakes" ? [] : findShorts(filter, shortWords)), [more, filter.series, filter.length, filter.q, filter.book, shortWords]); // eslint-disable-line react-hooks/exhaustive-deps
  const remakeHits = useMemo(() => (filter.series || filter.book || more === "shorts" ? [] : findRemakes(filter, remakeWords)), [more, filter.series, filter.length, filter.q, filter.book, remakeWords]); // eslint-disable-line react-hooks/exhaustive-deps
  const chosen = moreById(more);
  const series = seriesById(filter.series);
  const length = FILM_LENGTHS.find((l) => l.id === filter.length);
  const searching = Boolean(q.trim());
  const findingBook = Boolean(filter.book) && !more && byBook === undefined;
  const waiting = findingBook || (searching && (words === undefined || (!filter.book && (shortWords === undefined || remakeWords === undefined))));
  const watched = (slug: string) => Boolean(progress[slug]?.done);
  const unfinished = unfinishedFilms(progress);
  const unfinishedRemade = unfinishedRemakes(progress);
  const found = hits.length + shortHits.length + remakeHits.length;
  /** "12 films, 30 one-minute answers and 2 films from James's essays and sermons" */
  const tally = (f: number, s: number, r: number) => {
    const parts = [f || (!s && !r) ? films(f) : "", s ? counted(SHORTS, s) : "", r ? counted(REMADE, r) : ""].filter(Boolean);
    return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0];
  };
  const clear = () => {
    setQ("");
    navigate(LIBRARY_PATH, { replace: true });
    box.current?.focus();
  };

  const where = [book && !more ? `on ${book.name}` : "", series ? `in ${series.name}` : "", length ? `${length.name.toLowerCase().replace("min", "minutes")}` : "", searching ? `for “${q.trim()}”` : ""].filter(Boolean).join(", ");
  const stop = /[?”]$/.test(where) && !where.endsWith("”") ? "" : ".";
  const status = !filtered
    ? `${tally(FILM_COUNT, SHORTS.count, REMADE.count)} in the library.`
    : found
      ? `${chosen ? counted(chosen, found) : tally(hits.length, shortHits.length, remakeHits.length)} ${where || "in the library"}${stop}${waiting ? " Still reading the spoken words." : ""}`
      : waiting
        ? findingBook
          ? "Finding the films on this book."
          : "Reading the spoken words."
        : `${chosen ? `No ${chosen.one}` : "No film"} ${where}${stop}`;

  const beside = DOORS.flatMap((d) => d.rooms).find((r) => r.href === LIBRARY_PATH)?.inside ?? [];

  return (
    <Layout>
      <SEOMeta
        title="Bible Films: The Story, the Books and the Big Ideas"
        description="Short narrated films on the whole story of the Bible, its books, what Christians believe, church history and the hard questions people ask. Search them, or choose a series."
        url="https://www.livewellbyjamesbell.co/study/films"
      />
      <InnerHead
        path={LIBRARY_PATH}
        title="Bible films"
        line={`${FILM_COUNT} short films on the Bible's story, its books, what Christians believe and the questions people ask. Search them, or choose a series. Every word is written under each film.`}
        plate="book"
      />

      <ApologeticsLink />

      <section ref={finder} className="fl-find" aria-labelledby="fl-find-title">
        <div className="fl-wrap">
          <h2 id="fl-find-title" className="sr-only">
            Find a film
          </h2>
          <form
            role="search"
            className="fl-search"
            onSubmit={(e) => {
              e.preventDefault();
              go({});
            }}
          >
            <label htmlFor="fl-q" className="sr-only">
              Search the films by title or by a word spoken in them
            </label>
            <Search className="fl-search__icon" size={20} strokeWidth={1.75} aria-hidden="true" />
            <input
              ref={box}
              id="fl-q"
              type="search"
              className="fl-search__box"
              placeholder="Search titles and spoken words"
              autoComplete="off"
              enterKeyHint="search"
              value={q}
              maxLength={80}
              onFocus={wantWords}
              onChange={(e) => {
                wantWords();
                setQ(e.target.value);
              }}
            />
          </form>

          {book && !more && (
            <p className="fl-book">
              <button type="button" className="fl-chip" aria-pressed="true" aria-label={`Films on ${book.name}: remove this filter`} onClick={() => go({ book: null })} data-book-filter={filter.book}>
                Films on {book.name}
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <Link href={`/study/bible/${filter.book}`} className="fl-all">
                The book of {book.name}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </p>
          )}

          <div className="fl-chips" role="group" aria-label="Series">
            <button type="button" className="fl-chip" aria-pressed={!filter.series && !more} onClick={() => go({ series: null })}>
              All series
            </button>
            {FILM_SERIES.map((s) => (
              <button key={s.id} type="button" className="fl-chip" aria-pressed={filter.series === s.id} onClick={() => go({ series: filter.series === s.id ? null : s.id })}>
                {s.name} <span className="fl-chip__n">{s.films.length}</span>
              </button>
            ))}
            {MORE_SERIES.map((m) => (
              <button key={m.id} type="button" className="fl-chip" aria-pressed={more === m.id} onClick={() => go(more === m.id ? { series: null } : { series: null, more: m.id })}>
                {m.name} <span className="fl-chip__n">{m.count}</span>
              </button>
            ))}
          </div>
          <div className="fl-chips fl-chips--length" role="group" aria-label="Length">
            <button type="button" className="fl-chip" aria-pressed={!filter.length} onClick={() => go({ length: null })}>
              Any length
            </button>
            {FILM_LENGTHS.map((l) => (
              <button key={l.id} type="button" className="fl-chip" aria-pressed={filter.length === l.id} onClick={() => go({ length: filter.length === l.id ? null : l.id })}>
                {l.name}
              </button>
            ))}
          </div>

          <div className="fl-status">
            <p role="status" aria-live="polite" data-film-count={hits.length} data-found={found}>
              {status}
            </p>
            {filtered && (
              <button type="button" className="fl-clear" onClick={clear}>
                <X size={16} strokeWidth={1.75} aria-hidden="true" /> Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {filtered ? (
        <section className="fl-sec" aria-labelledby="fl-found-title">
          <div className="fl-wrap">
            <h2 id="fl-found-title" className="fl-h2">
              {book && !more ? `Films on ${book.name}` : series ? series.name : chosen ? chosen.name : searching ? "Films found" : length ? `Films ${length.name.toLowerCase()}` : "Films"}
            </h2>
            {book && !more && hits.length > 0 && !series && !length && !searching && (
              <p className="fl-line">{book.own ? `The film on the whole book first, then each film that quotes or reads from ${book.name}.` : `Each film that quotes or reads from ${book.name}.`}</p>
            )}
            {series && <p className="fl-line">{series.line}</p>}
            {chosen && <p className="fl-line">{chosen.line}</p>}
            {hits.length > 0 && (
              <Grid>
                {hits.map((h) => (
                  <li key={h.film.slug}>
                    <Card film={h.film} heard={h.heard} watched={watched(h.film.slug)} shelved={Boolean(series)} />
                  </li>
                ))}
              </Grid>
            )}

            {/* The one-minute answers: every one of them by question area when the series is chosen, a first few beside a search of everything. */}
            {more === "shorts" &&
              SHORT_AREAS.map((a) => {
                const here = shortsInArea(shortHits.map((h) => h.short), a.slug);
                if (!here.length) return null;
                return (
                  <div key={a.slug} className="fl-shelf" id={`area-${a.slug}`}>
                    <div className="fl-shelf__head">
                      <div>
                        <h3 className="fl-h3">{a.title}</h3>
                        <p className="fl-meta">{counted(SHORTS, here.length)}</p>
                      </div>
                      <Link href={`/questions/${a.slug}`} className="fl-all">
                        The questions in this area
                        <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                      </Link>
                    </div>
                    <Grid tall label={`One-minute answers: ${a.title}`}>
                      {shortHits
                        .filter((h) => here.includes(h.short))
                        .map((h) => (
                          <li key={h.short.id}>
                            <ShortCard short={h.short} heard={h.heard} watched={watchedShort(progress, h.short.id)} deep />
                          </li>
                        ))}
                    </Grid>
                  </div>
                );
              })}
            {!more && shortHits.length > 0 && (
              <div className="fl-shelf" id="found-shorts">
                <div className="fl-shelf__head">
                  <div>
                    <h3 className="fl-h3">{SHORTS.name}</h3>
                    <p className="fl-meta">{counted(SHORTS, shortHits.length)}</p>
                  </div>
                  {shortHits.length > TALL_SHELF && (
                    <Link href={moreHref("shorts", filter)} className="fl-all" replace onClick={() => finder.current?.scrollIntoView({ block: "start" })}>
                      See all {shortHits.length}
                      <span className="sr-only"> {SHORTS.many}</span>
                      <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                    </Link>
                  )}
                </div>
                <Grid tall>
                  {shortHits.slice(0, TALL_SHELF).map((h) => (
                    <li key={h.short.id}>
                      <ShortCard short={h.short} heard={h.heard} watched={watchedShort(progress, h.short.id)} deep />
                    </li>
                  ))}
                </Grid>
              </div>
            )}
            {remakeHits.length > 0 && (
              <div className={more ? undefined : "fl-shelf"} id="found-remakes">
                {!more && (
                  <div className="fl-shelf__head">
                    <div>
                      <h3 className="fl-h3">{REMADE.name}</h3>
                      <p className="fl-meta">{films(remakeHits.length)}</p>
                    </div>
                  </div>
                )}
                <Grid>
                  {remakeHits.map((h) => (
                    <li key={h.remake.slug}>
                      <RemakeCard remake={h.remake} heard={h.heard} watched={watchedRemake(progress, h.remake.slug)} deep={!more} />
                    </li>
                  ))}
                </Grid>
              </div>
            )}

            {found === 0 && (
              !waiting && (
                <div className="fl-none">
                  <p>
                    {searching
                      ? "Nothing matches those words with these filters on. Try one plain word, such as grace, exile or covenant, or clear the filters and search every film."
                      : filter.book && !more && !length && !series
                        ? book
                          ? `No film quotes or reads from ${book.name} yet. Every film is in the library.`
                          : "That is not a book the library knows. Every film is in the library."
                        : filter.book && !more
                          ? "No film on this book fits those filters. Choose another, or clear the filters."
                          : "Nothing here is that length. Choose another length, or clear the filters."}
                  </p>
                  <button type="button" className="btn btn--quiet" onClick={clear}>
                    Show every film
                  </button>
                </div>
              )
            )}
          </div>
        </section>
      ) : (
        <>
          <section className="fl-sec fl-sec--warm" aria-labelledby="fl-start-title">
            <div className="fl-wrap fl-start">
              <div>
                <h2 id="fl-start-title" className="fl-h2">
                  New here? Watch the welcome, then the whole Bible in three short films.
                </h2>
                <HomeIntro />
              </div>
              <ol className="fl-first" aria-label="The first films to watch">
                {filmsIn("story")
                  .slice(0, FIRST)
                  .map((f, i) => (
                    <li key={f.slug}>
                      <Link href={filmPageHref(f)} className="fl-row" onClick={() => followHash(filmPageHref(f))}>
                        <span className="fl-row__n" aria-hidden="true">
                          {i + 1}
                        </span>
                        <span className="fl-row__pic">
                          <img {...filmPicture(f.slug)} alt="" loading="lazy" decoding="async" />
                        </span>
                        <span className="fl-row__words">
                          <span className="fl-row__name">{f.title}</span>
                          <span className="fl-meta">
                            {clock(f.seconds)}
                            <span className="sr-only"> ({spokenLength(f.seconds)})</span>
                            {watched(f.slug) && (
                              <span className="fl-seen">
                                <Check size={14} strokeWidth={2} aria-hidden="true" /> Watched
                              </span>
                            )}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
              </ol>
            </div>
          </section>

          {unfinished.length + unfinishedRemade.length > 0 && (
            <section className="fl-sec" aria-labelledby="fl-continue-title">
              <div className="fl-wrap">
                <h2 id="fl-continue-title" className="fl-h2">
                  Continue watching
                </h2>
                <p className="fl-line">Films begun on this device and not finished. Nothing is sent anywhere.</p>
                <Grid row>
                  {[
                    ...unfinished.map((u) => ({ at: progress[u.film.slug]?.at ?? 0, card: <Card film={u.film} left={u.t} />, key: u.film.slug })),
                    ...unfinishedRemade.map((u) => ({ at: u.at, card: <RemakeCard remake={u.remake} left={u.t} />, key: `remake:${u.remake.slug}` })),
                  ]
                    .sort((a, b) => b.at - a.at)
                    .slice(0, SHELF)
                    .map((u) => (
                      <li key={u.key}>{u.card}</li>
                    ))}
                </Grid>
              </div>
            </section>
          )}

          <section className="fl-sec" aria-labelledby="fl-new-title">
            <div className="fl-wrap">
              <h2 id="fl-new-title" className="fl-h2">
                Newest
              </h2>
              <p className="fl-line">The films added most recently.</p>
              <Grid row>
                {newestFilms(NEWEST).map((f) => (
                  <li key={f.slug}>
                    <Card film={f} watched={watched(f.slug)} />
                  </li>
                ))}
              </Grid>
            </div>
          </section>

          <section className="fl-sec fl-sec--shelves" aria-labelledby="fl-all-title">
            <div className="fl-wrap">
              <h2 id="fl-all-title" className="fl-h2">
                Every series
              </h2>
              {FILM_SERIES.map((s) => {
                const all = filmsIn(s.id);
                const seen = all.filter((f) => watched(f.slug)).length;
                return (
                  <div key={s.id} className="fl-shelf" id={`series-${s.id}`}>
                    <div className="fl-shelf__head">
                      <div>
                        <h3 className="fl-h3">{s.name}</h3>
                        <p className="fl-line">{s.line}</p>
                        <p className="fl-meta">
                          {films(all.length)}. {runningTime(all)} in all.{seen > 0 ? ` You have watched ${seen}.` : ""}
                        </p>
                      </div>
                      {all.length > SHELF && (
                        <Link href={libraryHref({ series: s.id })} className="fl-all" replace onClick={() => finder.current?.scrollIntoView({ block: "start" })}>
                          See all {all.length}
                          <span className="sr-only"> in {s.name}</span>
                          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                    <Grid row label={`The first films in ${s.name}`}>
                      {all.slice(0, SHELF).map((f) => (
                        <li key={f.slug}>
                          <Card film={f} watched={watched(f.slug)} shelved deep />
                        </li>
                      ))}
                    </Grid>
                  </div>
                );
              })}
              {MORE_SERIES.map((m) => (
                <div key={m.id} className="fl-shelf" id={`series-${m.id}`}>
                  <div className="fl-shelf__head">
                    <div>
                      <h3 className="fl-h3">{m.name}</h3>
                      <p className="fl-line">{m.line}</p>
                      <p className="fl-meta">{counted(m, m.count)}.</p>
                    </div>
                    <Link href={moreHref(m.id)} className="fl-all" replace onClick={() => finder.current?.scrollIntoView({ block: "start" })}>
                      See all {m.count}
                      <span className="sr-only"> in {m.name}</span>
                      <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                    </Link>
                  </div>
                  {m.id === "shorts" ? (
                    <Grid row tall label={`The first of ${m.name}`}>
                      {shortHits.slice(0, TALL_SHELF).map((h) => (
                        <li key={h.short.id}>
                          <ShortCard short={h.short} watched={watchedShort(progress, h.short.id)} deep />
                        </li>
                      ))}
                    </Grid>
                  ) : (
                    <Grid row label={`The first films in ${m.name}`}>
                      {remakeHits.slice(0, SHELF).map((h) => (
                        <li key={h.remake.slug}>
                          <RemakeCard remake={h.remake} watched={watchedRemake(progress, h.remake.slug)} deep />
                        </li>
                      ))}
                    </Grid>
                  )}
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="fl-sec fl-sec--warm" aria-labelledby="fl-beside-title">
        <div className="fl-wrap">
          <p className="fl-voice">
            Every film is read aloud by a computer-made voice, not a person. Nothing plays until you press Play, and every word is written under the film, so no one needs sound.
          </p>
          {beside.length > 0 && (
            <>
              <h2 id="fl-beside-title" className="fl-h3">
                Beside the films
              </h2>
              <ul className="fl-beside">
                {beside.map((e) => (
                  <li key={e.id}>
                    <Link href={e.href}>
                      <span className="fl-beside__name">{e.name}</span>
                      <span className="fl-beside__line">{e.line}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </Layout>
  );
}
