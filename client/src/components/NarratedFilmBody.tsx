/**
 * The film block NarratedFilm shows: the film in the site's own player
 * (components/HostedVideo.tsx: a poster with a play button, no <video>
 * element until it is pressed, captions made from the recorded voice's own
 * timings), then "Read the words". Every spoken line is listed under the
 * film, with its verse reference, so nobody needs sound.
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
import { useId, useState } from "react";
import data from "@/data/narrated-films.json";
import HostedVideo from "@/components/HostedVideo";
import NarratedFilmFrame from "@/components/NarratedFilmFrame";
import UpNext from "@/components/UpNext";
import { followHash } from "@/lib/followHash";
import { captionsFor } from "@/lib/captions";
import { lengthLabel } from "@/lib/filmLength";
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
  if (!film) return null;
  const card = filmBySlug(film.slug);
  const place = card && !card.care ? placeInSeries(film.slug) : null;
  const nextFilm = place?.next ?? null;

  return (
    <NarratedFilmFrame
      slug={film.slug}
      band={band}
      title={film.title}
      titleId={titleId}
      seconds={film.seconds}
      place={
        place && {
          seriesId: place.series.id,
          seriesName: place.series.name,
          seriesHref: libraryHref({ series: place.series.id }),
          at: place.at,
          of: place.series.films.length,
          prev: place.prev && { href: filmPageHref(place.prev), title: place.prev.title },
          next: place.next && { href: filmPageHref(place.next), title: place.next.title },
        }
      }
    >
        <HostedVideo src={film.video} poster={film.poster} title={film.title} seconds={film.seconds} progressKey={film.slug} captions={captionsFor("films", film.slug)}
          playLabel="Play the film"
          started={started}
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
    </NarratedFilmFrame>
  );
}
