/**
 * /study/films/watch/:slug: one of the films remade from James's own essays,
 * sermons and book (lib/remakes.ts), on a page of its own: the film, its
 * title and length, what it was made from, every word it speaks, the film
 * before and after it, and the way to its book where the site has that page.
 *
 * Nothing about a film is typed here: the title, the length, the source and
 * the words are the film's own Script.md, written out by
 * scripts/build-shorts.mjs. The film is the site's own player
 * (components/HostedVideo.tsx): nothing is fetched until play is pressed.
 * scripts/prerender-heads.mjs writes each film's head from the same data.
 */
import { useEffect, useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import { ArrowRight, Check } from "lucide-react";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import HostedVideo from "@/components/HostedVideo";
import { PlayFrom, WordsDownload, useFollowWords } from "@/components/FollowWords";
import TurnNav from "@/components/TurnNav";
import UpNext from "@/components/UpNext";
import { captionsFor } from "@/lib/captions";
import { LIBRARY_PATH, arrivedToPlay, playOnArrival, readFilmProgress } from "@/lib/filmLibrary";
import { lengthLabel } from "@/lib/filmLength";
import { posterSet } from "@/lib/filmThumbs";
import { moreById, moreHref } from "@/lib/moreFilms";
import { REMAKES, REMAKE_WATCH, loadRemakeWords, remakeBySlug, remakeHref, remakeKey, remakePicture, remakePoster, remakeVideo, sourceLine, watchedRemake, type Remake, type RemakeSection } from "@/lib/remakes";
import "./film-library.css";

const SITE = "https://www.livewellbyjamesbell.co";
const SERIES = moreById("remakes")!;

export default function RemakeWatch() {
  const [, params] = useRoute(`${REMAKE_WATCH}/:slug`);
  const film = remakeBySlug(params?.slug);
  if (!film) {
    return (
      <Layout>
        <SEOMeta title="Film Not Found" description="That film is not here. Every film is in the film library." url={`${SITE}${LIBRARY_PATH}`} noindex />
        <PageHead door="Bible films" doorHref={LIBRARY_PATH} title="That film is not here." line="Every film on the site is in the film library." action={<Link href={LIBRARY_PATH} className="btn">The film library</Link>} />
      </Layout>
    );
  }
  // Keyed by the film, so the next film starts clean (its words, its watched tick).
  return <Watch key={film.slug} film={film} />;
}

function Watch({ film }: { film: Remake }) {
  const [words, setWords] = useState<RemakeSection[] | null | undefined>(undefined);
  const [tries, setTries] = useState(0);
  const [watched, setWatched] = useState(() => watchedRemake(readFilmProgress(), film.slug));
  const [saved, setSaved] = useState(true);
  // Play was pressed for this film under the one before it ("Up next"): that press starts it.
  const [started] = useState(() => arrivedToPlay(remakeKey(film.slug)));

  useEffect(() => {
    let live = true;
    loadRemakeWords()
      .then((w) => live && setWords(w[film.slug] ?? null))
      .catch(() => live && setWords(null));
    return () => {
      live = false;
    };
  }, [film.slug, tries]);

  // Every line under the film in one run, and where each section's lines begin in it.
  const spoken = useMemo(() => words?.flatMap((s) => s.lines.map((l) => l.text)), [words]);
  const firstOf = useMemo(() => (words ?? []).map((_, i, all) => all.slice(0, i).reduce((n, s) => n + s.lines.length, 0)), [words]);
  const follow = useFollowWords(captionsFor("remakes", film.slug), spoken, Boolean(words));

  const at = REMAKES.indexOf(film);
  const prev = at > 0 ? REMAKES[at - 1] : null;
  const next = at < REMAKES.length - 1 ? REMAKES[at + 1] : null;
  const from = sourceLine(film);

  return (
    <Layout>
      <SEOMeta
        title={`${film.title}: A Film`}
        description={`${from}, in James Bell's own words: a film of ${lengthLabel(film.seconds)}, with every word written under it.`}
        url={`${SITE}${remakeHref(film)}`}
        image={remakePoster(film.slug)}
      />
      <PageHead door={SERIES.name} doorHref={moreHref("remakes")} title={film.title} line={`${from}. ${lengthLabel(film.seconds)}.`} width="var(--w-content)" />

      <section className="rw" data-remake={film.slug}>
        <div className="rw__wrap">
          <div className={film.vertical ? "rw__film rw__film--tall" : "rw__film"}>
            <HostedVideo
              key={film.slug}
              vertical={film.vertical}
              src={remakeVideo(film.slug)}
              poster={remakePoster(film.slug)}
              posterSet={film.vertical ? undefined : posterSet("remakes", film.slug, remakePoster(film.slug))}
              title={film.title}
              seconds={film.seconds}
              progressKey={remakeKey(film.slug)}
              captions={captionsFor("remakes", film.slug)}
              onSaved={setSaved}
              handle={follow.player}
              onTime={follow.onTime}
              onEnded={() => setWatched(true)}
              started={started}
              after={
                <UpNext
                  series={SERIES.name}
                  back={moreHref("remakes")}
                  next={next && { title: next.title, seconds: next.seconds, picture: remakePicture(next), href: remakeHref(next), onPlay: () => playOnArrival(remakeKey(next.slug)) }}
                />
              }
            />
          </div>
          <p className="rw__note">
            Read aloud by a computer-made voice, not a person. Nothing plays until you press Play, and every word is written under the film.
            {watched && (
              <span className="fl-seen rw__seen">
                <Check size={14} strokeWidth={2} aria-hidden="true" /> Watched
              </span>
            )}
          </p>
          {!saved && <p className="rw__note">Couldn't save to this browser. What you have watched will not survive a reload.</p>}

          {film.page && (
            <p className="rw__from">
              <Link href={film.page.href} className="btn btn--quiet">
                {film.source.kind === "book" ? "The book" : "The essay"}: {film.page.title}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </p>
          )}

          <h2 className="fl-h2 rw__h2">Read the words</h2>
          {words && <WordsDownload title={film.title} parts={words} />}
          {words ? (
            <div className="rw__words" {...follow.box}>
              {words.map((s, i) => (
                <section key={i} aria-label={s.title}>
                  <h3 className="eyebrow">{s.title}</h3>
                  {s.lines.map((l, j) => {
                    const n = firstOf[i] + j;
                    return l.ref ? (
                      <blockquote key={j} {...follow.line(n)}>
                        <p>{l.text}</p>
                        <footer>
                          {l.ref}
                          <PlayFrom follow={follow} i={n} text={l.text} />
                        </footer>
                      </blockquote>
                    ) : (
                      <p key={j} {...follow.line(n)}>
                        {l.text}
                        <PlayFrom follow={follow} i={n} text={l.text} />
                      </p>
                    );
                  })}
                </section>
              ))}
            </div>
          ) : words === null ? (
            <p className="rw__note">
              The words could not be opened.{" "}
              <button
                type="button"
                className="fl-clear"
                onClick={() => {
                  setWords(undefined);
                  setTries((n) => n + 1);
                }}
              >
                Try again
              </button>
            </p>
          ) : (
            <p className="rw__note" role="status">
              Opening the words…
            </p>
          )}

          <TurnNav
            label={`Previous and next film in ${SERIES.name}`}
            prevLabel="Previous film"
            nextLabel="Next film"
            prev={prev && { href: remakeHref(prev), title: prev.title }}
            next={next && { href: remakeHref(next), title: next.title }}
          />
          <p className="rw__all">
            <Link href={moreHref("remakes")} className="btn btn--quiet">
              All {REMAKES.length} in {SERIES.name}
            </Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}
