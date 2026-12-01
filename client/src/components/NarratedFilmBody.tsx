/**
 * The film block NarratedFilm shows: a poster with a play button, then the
 * video, then "Read the words".
 *
 * Nothing of the video is asked for until play is pressed: before that there
 * is no <video> element at all, only the poster image. Every spoken line is
 * listed under the film, with its verse reference, so nobody needs sound.
 *
 * Under the words: the film before and the film after it in its series, and
 * the way back to the whole series in the film library (lib/filmLibrary.ts;
 * no film is typed here). A film on a care page offers none of that
 * (data/sensitive-pages.json, as with tools). Where the film was left, and
 * that it was finished, is kept on the device so the library can offer
 * "Continue watching".
 */
import { useId, useRef, useState } from "react";
import { Link } from "wouter";
import { Play } from "lucide-react";
import data from "@/data/narrated-films.json";
import TurnNav from "@/components/TurnNav";
import { lengthLabel } from "@/lib/filmLength";
import { FILM_ANCHOR, clock, filmBySlug, filmPageHref, libraryHref, noteFilmProgress, placeInSeries, readFilmProgress } from "@/lib/filmLibrary";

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
  const [playing, setPlaying] = useState(false);
  const titleId = useId();
  // Where this device left the film (read once, when the block mounts).
  const [left] = useState(() => {
    const p = readFilmProgress()[slug];
    return p && !p.done && p.t >= 5 ? p.t : 0;
  });
  const noted = useRef(0);
  if (!film) return null;
  const card = filmBySlug(film.slug);
  const place = card && !card.care ? placeInSeries(film.slug) : null;
  const note = (v: HTMLVideoElement, done = false) => {
    noted.current = v.currentTime;
    noteFilmProgress(film.slug, v.currentTime, done);
  };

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

        <div
          style={{
            position: "relative",
            aspectRatio: "16 / 9",
            background: "var(--bone-muted)",
            border: "1px solid var(--line)",
            borderRadius: "var(--radius-md)",
            overflow: "hidden",
          }}
        >
          {playing ? (
            <video
              controls
              autoPlay
              playsInline
              poster={film.poster}
              aria-label={film.title}
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                if (left && left < v.duration - 5) v.currentTime = left;
              }}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (Math.abs(v.currentTime - noted.current) >= 5) note(v);
              }}
              onPause={(e) => {
                if (!e.currentTarget.ended) note(e.currentTarget);
              }}
              onEnded={(e) => note(e.currentTarget, true)}
              style={{ display: "block", width: "100%", height: "100%" }}
            >
              <source src={film.video} type="video/mp4" />
              <a href={film.video}>Download the film</a>
            </video>
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={left ? `Keep watching the film from ${clock(left)}: ${film.title}` : `Play the film: ${film.title} (${lengthLabel(film.seconds)})`}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                padding: 0,
                border: "none",
                background: "none",
                cursor: "pointer",
              }}
            >
              <img
                src={film.poster}
                alt=""
                width={1920}
                height={1080}
                loading="lazy"
                decoding="async"
                style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
              />
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "14px 22px",
                  minHeight: "48px",
                  borderRadius: "var(--radius-pill)",
                  background: "var(--charcoal)",
                  color: "var(--charcoal-fg)",
                  fontFamily: "var(--U)",
                  fontSize: "15px",
                  fontWeight: 600,
                  boxShadow: "var(--shadow-card)",
                }}
              >
                <Play size={18} fill="currentColor" />
                {left ? `Keep watching from ${clock(left)}` : "Play the film"}
              </span>
            </button>
          )}
        </div>

        <details style={{ marginTop: "var(--s-2)" }}>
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
          <ol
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
              <li key={i} style={{ marginBottom: "0.5em" }}>
                {line.shown ? "On screen: " : ""}
                {line.ref ? `“${line.text.replace(/^“|”$/g, "")}”` : line.text}
                {line.ref && (
                  <span style={{ fontFamily: "var(--U)", fontSize: "13px", color: "var(--ink-muted)" }}>
                    {" "}
                    ({line.ref}, {film.translation})
                  </span>
                )}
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
