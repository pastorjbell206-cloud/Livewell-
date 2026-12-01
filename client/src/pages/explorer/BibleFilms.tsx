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
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, Check, Search, X } from "lucide-react";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import InnerHead from "@/components/art/InnerHead";
import HomeIntro from "@/pages/home/HomeIntro";
import { followHash } from "@/lib/followHash";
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
  posterFor,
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
import "./film-library.css";

/** How many of a series the open library shows before "See all". */
const SHELF = 4;
const NEWEST = 4;
/** The first films to watch after the welcome: the head of "The Bible's story". */
const FIRST = 3;

const films = (n: number) => `${n} ${n === 1 ? "film" : "films"}`;

/** One film. `shelved`: the card sits under its series' own heading, so the series is not said again. */
function Card({ film, heard, left, watched, shelved, deep }: { film: FilmCard; heard?: string; left?: number; watched?: boolean; shelved?: boolean; deep?: boolean }) {
  const href = filmPageHref(film);
  const Title = deep ? "h4" : "h3";
  return (
    <Link href={href} className="fl-card" onClick={() => followHash(href)} data-film={film.slug}>
      <span className="fl-pic">
        <img src={posterFor(film.slug)} alt="" loading="lazy" decoding="async" width={320} height={180} />
        <span className="fl-len" aria-hidden="true">
          {clock(film.seconds)}
        </span>
        {left !== undefined && <span className="fl-bar" aria-hidden="true" style={{ width: `${Math.min(100, Math.round((left / film.seconds) * 100))}%` }} />}
      </span>
      <Title className="fl-name">{film.title}</Title>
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
function Grid({ children, label, row }: { children: React.ReactNode; label?: string; row?: boolean }) {
  return (
    <ul className={row ? "fl-grid fl-grid--row" : "fl-grid"} aria-label={label}>
      {children}
    </ul>
  );
}

export default function BibleFilms() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const inAddress = useMemo(() => readFilter(search), [search]);
  const [q, setQ] = useState(inAddress.q);
  const filter: FilmFilter = { series: inAddress.series, length: inAddress.length, q };
  const [words, setWords] = useState<FilmWords | null | undefined>(undefined);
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
  }, [inAddress.series, inAddress.length]);

  /** The spoken words are a large file, so they are fetched only once someone searches. */
  const wantWords = () => {
    if (asked.current) return;
    asked.current = true;
    loadFilmWords()
      .then(setWords)
      .catch(() => setWords(null));
  };
  useEffect(() => {
    if (inAddress.q) wantWords();
    // once, for a search that arrived in the address
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (next: Partial<FilmFilter>) => navigate(libraryHref({ ...filter, ...next }), { replace: true });
  // The address follows the typing a moment behind it, so it is not rewritten on every key.
  useEffect(() => {
    if (q.trim() === inAddress.q) return;
    const id = window.setTimeout(() => go({}), 350);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const filtered = isFiltered(filter);
  const hits = useMemo(() => findFilms(filter, words), [filter.series, filter.length, filter.q, words]); // eslint-disable-line react-hooks/exhaustive-deps
  const series = seriesById(filter.series);
  const length = FILM_LENGTHS.find((l) => l.id === filter.length);
  const searching = Boolean(q.trim());
  const waiting = searching && words === undefined;
  const watched = (slug: string) => Boolean(progress[slug]?.done);
  const unfinished = unfinishedFilms(progress);
  const clear = () => {
    setQ("");
    navigate(LIBRARY_PATH, { replace: true });
    box.current?.focus();
  };

  const where = [series ? `in ${series.name}` : "", length ? `${length.name.toLowerCase().replace("min", "minutes")}` : "", searching ? `for “${q.trim()}”` : ""].filter(Boolean).join(", ");
  const stop = /[?”]$/.test(where) && !where.endsWith("”") ? "" : ".";
  const status = !filtered
    ? `${films(FILM_COUNT)} in the library.`
    : hits.length
      ? `${films(hits.length)} ${where}${stop}${waiting ? " Still reading the spoken words." : ""}`
      : waiting
        ? "Reading the spoken words."
        : `No film ${where}${stop}`;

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

          <div className="fl-chips" role="group" aria-label="Series">
            <button type="button" className="fl-chip" aria-pressed={!filter.series} onClick={() => go({ series: null })}>
              All series
            </button>
            {FILM_SERIES.map((s) => (
              <button key={s.id} type="button" className="fl-chip" aria-pressed={filter.series === s.id} onClick={() => go({ series: filter.series === s.id ? null : s.id })}>
                {s.name} <span className="fl-chip__n">{s.films.length}</span>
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
            <p role="status" aria-live="polite" data-film-count={hits.length}>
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
              {series ? series.name : searching ? "Films found" : length ? `Films ${length.name.toLowerCase()}` : "Films"}
            </h2>
            {series && <p className="fl-line">{series.line}</p>}
            {hits.length > 0 ? (
              <Grid>
                {hits.map((h) => (
                  <li key={h.film.slug}>
                    <Card film={h.film} heard={h.heard} watched={watched(h.film.slug)} shelved={Boolean(series)} />
                  </li>
                ))}
              </Grid>
            ) : (
              !waiting && (
                <div className="fl-none">
                  <p>
                    {searching
                      ? "Nothing matches those words with these filters on. Try one plain word, such as grace, exile or covenant, or clear the filters and search every film."
                      : "No film is that length in this series. Choose another length, or clear the filters."}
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
                          <img src={posterFor(f.slug)} alt="" loading="lazy" decoding="async" width={160} height={90} />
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

          {unfinished.length > 0 && (
            <section className="fl-sec" aria-labelledby="fl-continue-title">
              <div className="fl-wrap">
                <h2 id="fl-continue-title" className="fl-h2">
                  Continue watching
                </h2>
                <p className="fl-line">Films begun on this device and not finished. Nothing is sent anywhere.</p>
                <Grid row>
                  {unfinished.slice(0, SHELF).map(({ film, t }) => (
                    <li key={film.slug}>
                      <Card film={film} left={t} />
                    </li>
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
