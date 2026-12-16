/**
 * /study/films/bible/:slug: one LiveWell Bible Film. The film block is the
 * site's own narrated film (NarratedFilm, at this page's address: player,
 * captions, words under the film). Under it, the study notes from the
 * film's research dossier (data/bible-films.json): the question, the short
 * answer, the passages, the historical sources, where Christians differ,
 * and questions for a group.
 */
import { Link, useRoute } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import NarratedFilm from "@/components/NarratedFilm";
import TurnNav from "@/components/TurnNav";
import { refHref } from "@/lib/scripture-ref";
import { BIBLE_FILMS, BIBLE_FILMS_PATH, bibleFilmBySlug, bibleFilmHref, isLive } from "@/lib/bibleFilms";
import "./film-library.css";

const SITE = "https://www.livewellbyjamesbell.co";

export default function BibleFilmWatch() {
  const [, params] = useRoute(`${BIBLE_FILMS_PATH}/:slug`);
  const film = bibleFilmBySlug(params?.slug);
  if (!film) {
    return (
      <Layout>
        <SEOMeta title="Film Not Found" description="That film is not here. Every Bible film is in the collection." url={`${SITE}${BIBLE_FILMS_PATH}`} noindex />
        <PageHead door="Bible films" doorHref={BIBLE_FILMS_PATH} title="That film is not here." line="Every Bible film is in the collection." action={<Link href={BIBLE_FILMS_PATH} className="btn">LiveWell Bible Films</Link>} />
      </Layout>
    );
  }
  const live = BIBLE_FILMS.filter(isLive);
  const at = live.indexOf(film);
  const prev = at > 0 ? live[at - 1] : null;
  const next = at >= 0 && at < live.length - 1 ? live[at + 1] : null;
  const href = bibleFilmHref(film.slug);

  return (
    <Layout>
      <SEOMeta title={`${film.title} | LiveWell Bible Films`} description={film.question ?? film.title} url={`${SITE}${href}`} />
      <PageHead door="LiveWell Bible Films" doorHref={BIBLE_FILMS_PATH} title={film.title} line={film.question} width="var(--w-content)" />

      <NarratedFilm page={href} />

      <section className="rw bf-notes" aria-label="Study notes">
        <div className="rw__wrap">
          {film.answer && (
            <>
              <h2 className="fl-h2 rw__h2">The short answer</h2>
              <p className="bf-notes__read">{film.answer}</p>
            </>
          )}
          {film.passages && film.passages.length > 0 && (
            <>
              <h2 className="fl-h2 rw__h2">Read the passages</h2>
              <ul className="bf-notes__refs">
                {film.passages.map((p) => {
                  const to = refHref(p);
                  return <li key={p}>{to ? <Link href={to}>{p}</Link> : p}</li>;
                })}
              </ul>
            </>
          )}
          {film.sources && film.sources.length > 0 && (
            <>
              <h2 className="fl-h2 rw__h2">What the early church wrote</h2>
              <ul className="bf-notes__list">
                {film.sources.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </>
          )}
          {film.differ && (
            <>
              <h2 className="fl-h2 rw__h2">Where Christians differ</h2>
              <p className="bf-notes__read">{film.differ}</p>
            </>
          )}
          {film.questions && film.questions.length > 0 && (
            <>
              <h2 className="fl-h2 rw__h2">Questions to talk over</h2>
              <ol className="bf-notes__list">
                {film.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ol>
            </>
          )}

          <TurnNav
            label="Previous and next Bible film"
            prevLabel="Previous film"
            nextLabel="Next film"
            prev={prev && { href: bibleFilmHref(prev.slug), title: prev.title }}
            next={next && { href: bibleFilmHref(next.slug), title: next.title }}
          />
          <p className="rw__all">
            <Link href={BIBLE_FILMS_PATH} className="btn btn--quiet">
              All of LiveWell Bible Films
            </Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}
