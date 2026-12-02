/**
 * The film block NarratedFilm shows: the film in the site's own player
 * (components/HostedVideo.tsx: a poster with a play button, no <video>
 * element until it is pressed, captions made from the recorded voice's own
 * timings), then "Read the words". Every spoken line is listed under the
 * film, with its verse reference, so nobody needs sound. With the words
 * open, the line being spoken is marked as the film plays, and pressing a
 * line plays the film from it (components/FollowWords.tsx).
 *
 * Under the words: the film before and the film after it in its series, and
 * the way back to the whole series in the film library (lib/filmLibrary.ts;
 * no film is typed here). When the film ends, the same next film is offered
 * under the player as "Up next" (components/UpNext.tsx): it starts only when
 * Play is pressed. A film on a care page offers none of that
 * (data/sensitive-pages.json, as with tools). Where the film was left, and
 * that it was finished, is kept on the device so the library can offer
 * "Continue watching".
 */
import { useId, useMemo, useState } from "react";
import { Link } from "wouter";
import data from "@/data/narrated-films.json";
import HostedVideo from "@/components/HostedVideo";
import { PlayFrom, WordsDownload, useFollowWords } from "@/components/FollowWords";
import TurnNav from "@/components/TurnNav";
import UpNext from "@/components/UpNext";
import { followHash } from "@/lib/followHash";
import { captionsFor } from "@/lib/captions";
import { lengthLabel } from "@/lib/filmLength";
import { posterSet } from "@/lib/filmThumbs";
import { FILM_ANCHOR, arrivedToPlay, filmBySlug, filmPageHref, filmPicture, libraryHref, placeInSeries, playOnArrival } from "@/lib/filmLibrary";

type Line = { text: string; ref?: string; shown?: boolean };
type FilmData = {
  slug: string;
  title: string;
  page: string;
  video: string;
  poster: string;
  seconds: number;
  translation: string;
  lines: Line[];
};
const FILMS = (data as { films: FilmData[] }).films;

export { lengthLabel };

export default function NarratedFilmBody({
  slug,
  band,
}: {
  slug: string;
  band: "bone" | "warm";
}) {
  const film = FILMS.find((f) => f.slug === slug);
  const titleId = useId();
  // Play was pressed for this film under the one before it ("Up next"): that press starts it.
  const [started] = useState(() => arrivedToPlay(slug));
  const [wordsOpen, setWordsOpen] = useState(false);
  const spoken = useMemo(() => film?.lines.map((l) => l.text), [film]);
  const follow = useFollowWords(captionsFor("films", slug), spoken, wordsOpen);
  if (!film) return null;
  const card = filmBySlug(film.slug);
  const place = card && !card.care ? placeInSeries(film.slug) : null;
  const nextFilm = place?.next ?? null;

  return (
    <section
      id={FILM_ANCHOR}
      aria-labelledby={titleId}
      data-narrated-film={film.slug}
      style={{
        background: band === "warm" ? "var(--bone-warm)" : "var(--bone)",
        padding: "var(--s-5) var(--gutter)",
        scrollMarginTop: "var(--s-6)",
      }}
    >
      <div style={{ maxWidth: "var(--w-content)", margin: "0 auto" }}>
        <div className="eyebrow" style={{ marginBottom: "10px" }}>
          A short film
        </div>
        <h2
          id={titleId}
          style={{
            fontFamily: "var(--F)",
            fontSize: "var(--fs-h2)",
            fontWeight: 400,
            lineHeight: 1.15,
            color: "var(--ink)",
            margin: "0 0 6px",
          }}
        >
          {film.title}
        </h2>
        <p
          style={{
            fontFamily: "var(--U)",
            fontSize: "14px",
            lineHeight: 1.6,
            color: "var(--ink-muted)",
            margin: "0 0 var(--s-2)",
          }}
        >
          {lengthLabel(film.seconds)}. Read aloud by a computer-made voice, not
          a person. Every word is under the film.
        </p>

        <HostedVideo src={film.video} poster={film.poster} posterSet={posterSet("films", film.slug, film.poster)} title={film.title} seconds={film.seconds} progressKey={film.slug} captions={captionsFor("films", film.slug)}
          playLabel="Play the film"
          started={started}
          handle={follow.player}
          onTime={follow.onTime}
          after={
            place && (
              <UpNext
                series={place.series.name}
                back={libraryHref({ series: place.series.id })}
                next={
                  nextFilm && {
                    title: nextFilm.title,
                    seconds: nextFilm.seconds,
                    picture: filmPicture(nextFilm.slug),
                    href: filmPageHref(nextFilm),
                    onPlay: () => {
                      playOnArrival(nextFilm.slug);
                      followHash(`#${FILM_ANCHOR}`);
                    },
                  }
                }
              />
            )
          }
        />

        <details style={{ marginTop: "var(--s-2)" }} onToggle={(e) => setWordsOpen(e.currentTarget.open)}>
          <summary
            style={{
              fontFamily: "var(--U)",
              fontSize: "15px",
              fontWeight: 600,
              color: "var(--ink)",
              cursor: "pointer",
              minHeight: "44px",
              display: "flex",
              alignItems: "center",
            }}
          >
            Read the words
          </summary>
          <WordsDownload
            title={film.title}
            parts={[{ lines: film.lines.map((l) => ({ text: `${l.shown ? "On screen: " : ""}${l.text}`, ref: l.ref ? `${l.ref}, ${film.translation}` : undefined })) }]}
          />
          <ol
            {...follow.box}
            style={{
              margin: "var(--s-1) 0 0",
              paddingLeft: "1.4em",
              maxWidth: "68ch",
              fontFamily: "var(--font-reading)",
              fontSize: "var(--fs-lede)",
              lineHeight: 1.65,
              color: "var(--ink)",
            }}
          >
            {film.lines.map((line, i) => (
              <li key={i} {...follow.line(i)} style={{ marginBottom: "0.5em" }}>
                {line.shown ? "On screen: " : ""}
                {line.ref ? `“${line.text.replace(/^“|”$/g, "")}”` : line.text}
                {line.ref && (
                  <span style={{ fontFamily: "var(--U)", fontSize: "13px", color: "var(--ink-muted)" }}>
                    {" "}
                    ({line.ref}, {film.translation})
                  </span>
                )}
                <PlayFrom follow={follow} i={i} text={line.text} />
              </li>
            ))}
          </ol>
        </details>

        {place && (
          <div style={{ marginTop: "var(--s-3)", paddingTop: "var(--s-3)", borderTop: "1px solid var(--line)" }}>
            <p style={{ fontFamily: "var(--U)", fontSize: "15px", lineHeight: 1.6, color: "var(--ink-muted)", margin: 0 }}>
              Film {place.at} of {place.series.films.length} in{" "}
              <Link
                href={libraryHref({ series: place.series.id })}
                data-film-series={place.series.id}
                style={{ color: "var(--ink)", fontWeight: 600, textDecoration: "underline", textDecorationColor: "var(--mustard)", textUnderlineOffset: "3px" }}
              >
                {place.series.name}
              </Link>
              .
            </p>
            <div>
              <TurnNav
                className="nf-turn"
                label={`Previous and next film in ${place.series.name}`}
                prevLabel="Previous film"
                nextLabel="Next film"
                prev={place.prev && { href: filmPageHref(place.prev), title: place.prev.title }}
                next={place.next && { href: filmPageHref(place.next), title: place.next.title }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
