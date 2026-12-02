/**
 * "Short answers": the one-minute films that belong to a question page
 * (/questions/<area>/<slug>), as a row of tall cards. Pressing one plays it
 * in place, in the site's own player (components/HostedVideo.tsx), with every
 * spoken line under it.
 *
 * Which Shorts a page has is never typed: the page passes its own address
 * and the row reads lib/shorts.ts (the Shorts' own scripts, written out by
 * scripts/build-shorts.mjs). A page with none shows nothing.
 *
 * Nothing plays by itself, and one Short never rolls into the next. When one
 * ends the next is offered under the player as "Up next"
 * (components/UpNext.tsx, as under every film), except on a care page (a page whose
 * own words send a reader to Find Help): there nothing further is offered,
 * and the way to Find Help stays under the row.
 *
 * A link from the film library opens a Short ready to play:
 * /questions/...?short=<id>#short-answers.
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useSearch } from "wouter";
import { Check, Play, X } from "lucide-react";
import HostedVideo from "@/components/HostedVideo";
import { PlayFrom, WordsDownload, useFollowWords } from "@/components/FollowWords";
import UpNext from "@/components/UpNext";
import { captionsFor } from "@/lib/captions";
import { holdInView } from "@/lib/followHash";
import { moreById, moreHref } from "@/lib/moreFilms";
import { clock, readFilmProgress, spokenLength, type FilmProgress } from "@/lib/filmLibrary";
import { SHORTS_ANCHOR, SHORT_PARAM, loadShortWords, shortCover, shortKey, shortPicture, shortVideo, shortsOn, watchedShort, type ShortLine } from "@/lib/shorts";
import "./short-answers.css";

const SERIES = moreById("shorts")!;

export default function ShortAnswers({ page }: { page: string }) {
  const shorts = shortsOn(page);
  const asked = new URLSearchParams(useSearch()).get(SHORT_PARAM);
  const linked = shorts.find((s) => s.id === asked)?.id ?? null;
  const [active, setActive] = useState<string | null>(linked);
  /** The reader pressed a card (so the film starts), as against arriving by a link (so it waits). */
  const [pressed, setPressed] = useState(false);
  const [progress, setProgress] = useState<FilmProgress>(readFilmProgress);
  const [saved, setSaved] = useState(true);
  const [words, setWords] = useState<Record<string, ShortLine[]> | null | undefined>(undefined);
  const wanted = useRef(false);
  const section = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const [wordsOpen, setWordsOpen] = useState(false);
  // The open Short's lines, once its words have loaded: marked as it plays, and each plays the Short from itself.
  const spoken = useMemo(() => (active ? words?.[active]?.map((l) => l.text) : undefined), [words, active]);
  const follow = useFollowWords(captionsFor("shorts", active ?? ""), spoken, wordsOpen && active !== null);

  // A link to another Short of this page, followed while the page is open: open that one, waiting.
  const [seen, setSeen] = useState(linked);
  if (linked !== seen) {
    setSeen(linked);
    if (linked) {
      setActive(linked);
      setPressed(false);
    }
  }
  // Arriving by a link to one Short: bring the row into view (the page loads after the address does).
  useEffect(() => {
    if (!linked || window.location.hash !== `#${SHORTS_ANCHOR}`) return;
    section.current?.scrollIntoView({ block: "start" });
    // The page above is still arriving (its film, its pictures): keep the row in place until it settles.
    holdInView(SHORTS_ANCHOR);
  }, [linked]);

  if (!shorts.length) return null;
  const care = shorts.some((s) => s.care);
  const at = shorts.findIndex((s) => s.id === active);
  const now = at >= 0 ? shorts[at] : null;
  const next = now && !care ? (shorts[at + 1] ?? null) : null;

  const play = (id: string) => {
    setActive(id);
    setPressed(true);
    // Say what opened to a screen reader, and keep the player in sight on a phone.
    window.setTimeout(() => {
      name.current?.focus({ preventScroll: true });
      name.current?.closest(".sa__stage")?.scrollIntoView({ block: "nearest" });
    }, 0);
  };
  const wantWords = () => {
    if (wanted.current) return;
    wanted.current = true;
    loadShortWords()
      .then(setWords)
      .catch(() => {
        wanted.current = false;
        setWords(null);
      });
  };
  const lines = now ? words?.[now.id] : undefined;

  return (
    <section ref={section} id={SHORTS_ANCHOR} className="sa no-print" aria-labelledby={titleId} data-short-answers={shorts.length}>
      <div className="eyebrow sa__eyebrow">About one minute each</div>
      <h2 id={titleId} className="sa__title">
        Short answers
      </h2>
      <p className="sa__line">
        {shorts.length === 1 ? "One short film" : `${shorts.length} short films`} on this question. Read aloud by a computer-made voice, not a person. Nothing plays until you press it, and every word is written under the film.
      </p>

      {now && (
        <div className="sa__stage" data-short={now.id}>
          <HostedVideo
            key={now.id}
            vertical
            started={pressed}
            src={shortVideo(now.id)}
            poster={shortCover(now.id)}
            title={now.hookTitle}
            seconds={now.seconds}
            progressKey={shortKey(now.id)}
            captions={captionsFor("shorts", now.id)}
            onSaved={setSaved}
            handle={follow.player}
            onTime={follow.onTime}
            onEnded={() => setProgress(readFilmProgress())}
            after={
              !care && (
                <UpNext
                  series={SERIES.name}
                  back={moreHref("shorts")}
                  next={next && { title: next.hookTitle, seconds: next.seconds, picture: shortPicture(next.id), onPlay: () => play(next.id) }}
                />
              )
            }
          />
          <div className="sa__about">
            <h3 ref={name} tabIndex={-1} className="sa__now">
              {now.hookTitle}
            </h3>
            <p className="sa__meta">
              {spokenLength(now.seconds)}
              {watchedShort(progress, now.id) && (
                <span className="sa__seen">
                  <Check size={14} strokeWidth={2} aria-hidden="true" /> Watched
                </span>
              )}
            </p>
            {!saved && <p className="sa__meta">Couldn't save to this browser. What you have watched will not survive a reload.</p>}
            <details
              className="sa__words"
              onToggle={(e) => {
                setWordsOpen(e.currentTarget.open);
                if (e.currentTarget.open) wantWords();
              }}
            >
              <summary>Read the words</summary>
              {lines && <WordsDownload title={now.hookTitle} parts={[{ lines }]} />}
              {lines ? (
                <ol {...follow.box}>
                  {lines.map((l, i) => (
                    <li key={i} {...follow.line(i)}>
                      {l.ref ? `“${l.text}”` : l.text}
                      {l.ref && <span className="sa__ref"> ({l.ref})</span>}
                      <PlayFrom follow={follow} i={i} text={l.text} />
                    </li>
                  ))}
                </ol>
              ) : words === null ? (
                <p className="sa__meta">
                  The words could not be opened.{" "}
                  <button type="button" className="sa__link" onClick={wantWords}>
                    Try again
                  </button>
                </p>
              ) : (
                <p className="sa__meta" role="status">
                  Opening the words…
                </p>
              )}
            </details>
            <div className="sa__acts">
              <button
                type="button"
                className="btn btn--quiet"
                onClick={() => {
                  setActive(null);
                  setProgress(readFilmProgress());
                }}
              >
                <X size={16} strokeWidth={1.75} aria-hidden="true" /> Close the film
              </button>
            </div>
          </div>
        </div>
      )}

      <ul className="sa__row">
        {shorts.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className="sa__card"
              aria-pressed={s.id === active}
              aria-label={`Play: ${s.hookTitle} (${spokenLength(s.seconds)}${watchedShort(progress, s.id) ? ", watched" : ""})`}
              onClick={() => play(s.id)}
              data-short-card={s.id}
            >
              <span className="sa__pic">
                <img {...shortPicture(s.id)} alt="" loading="lazy" decoding="async" />
                <span className="sa__play" aria-hidden="true">
                  <Play size={16} fill="currentColor" />
                </span>
                <span className="sa__len" aria-hidden="true">
                  {clock(s.seconds)}
                </span>
              </span>
              <span className="sa__name">{s.hookTitle}</span>
              {watchedShort(progress, s.id) && (
                <span className="sa__seen">
                  <Check size={14} strokeWidth={2} aria-hidden="true" /> Watched
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {care && (
        <p className="sa__help">
          <Link href="/help">Find Help</Link> lists places to turn now.
        </p>
      )}
    </section>
  );
}
