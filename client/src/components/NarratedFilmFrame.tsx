/**
 * The frame of a film block: its label, name, the line under it, then the
 * player and the words (given as children), then the film's place in its
 * series.
 *
 * It is drawn twice, by one piece of code, so the two can't drift apart:
 *   - by NarratedFilmBody, around the real player and the real words;
 *   - by NarratedFilmHold below, while NarratedFilmBody's own script is on
 *     its way. The hold shows the same name and line, a quiet box where the
 *     player will be, and keeps the room for everything under it. So the
 *     film takes its place in a block that is already its height, and the
 *     page under it does not move (it jumped by more than half a screen on a
 *     slow phone: /skeptics measured 0.61).
 *
 * The hold reads one small file (data/narrated-film-heads.json: names,
 * lengths and each series' order, written by scripts/build-narrated-films.mjs)
 * and none of the film library's code.
 */
import type { ReactNode } from "react";
import { Link } from "wouter";
import TurnNav, { type Turn } from "@/components/TurnNav";
import { lengthLabel } from "@/lib/filmLength";
import heads from "@/data/narrated-film-heads.json";

/** Where the block sits on its page (#film). The film library reads the same word. */
export const FILM_BLOCK_ID = "film";

export interface FramePlace {
  seriesId: string;
  seriesName: string;
  /** The series in the film library; the hold has no link to offer yet. */
  seriesHref?: string;
  at: number;
  of: number;
  prev: Turn | null;
  next: Turn | null;
}

export default function NarratedFilmFrame({
  slug,
  band,
  title,
  titleId,
  seconds,
  place,
  hold = false,
  children,
}: {
  slug: string;
  band: "bone" | "warm";
  title: string;
  titleId?: string;
  seconds: number;
  place: FramePlace | null;
  /** The place-holder drawn before the film's own script arrives. */
  hold?: boolean;
  children: ReactNode;
}) {
  const seriesLook = { color: "var(--ink)", fontWeight: 600, textDecoration: "underline", textDecorationColor: "var(--mustard)", textUnderlineOffset: "3px" } as const;
  return (
    <section
      id={FILM_BLOCK_ID}
      aria-labelledby={titleId}
      aria-busy={hold || undefined}
      {...(hold ? { "data-narrated-film-hold": slug } : { "data-narrated-film": slug })}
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
          {title}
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
          {lengthLabel(seconds)}. Read aloud by a computer-made voice, not
          a person. Every word is under the film.
        </p>

        {children}

        {place && (
          // In the hold these links lead nowhere yet, so they keep their room and are not shown.
          <div aria-hidden={hold || undefined} style={{ marginTop: "var(--s-3)", paddingTop: "var(--s-3)", borderTop: "1px solid var(--line)", visibility: hold ? "hidden" : undefined }}>
            <p style={{ fontFamily: "var(--U)", fontSize: "15px", lineHeight: 1.6, color: "var(--ink-muted)", margin: 0 }}>
              Film {place.at} of {place.of} in{" "}
              {place.seriesHref ? (
                <Link href={place.seriesHref} data-film-series={place.seriesId} style={seriesLook}>
                  {place.seriesName}
                </Link>
              ) : (
                <span style={seriesLook}>{place.seriesName}</span>
              )}
              .
            </p>
            <div>
              <TurnNav
                className="nf-turn"
                label={`Previous and next film in ${place.seriesName}`}
                prevLabel="Previous film"
                nextLabel="Next film"
                prev={place.prev}
                next={place.next}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

type Head = [title: string, seconds: number, care?: number];
const HEADS = heads as unknown as { films: Record<string, Head>; series: [id: string, name: string, films: string[]][] };

/** A film's place in its series from the small file alone. A film on a care page has none. */
function holdPlace(slug: string): FramePlace | null {
  if (HEADS.films[slug]?.[2]) return null;
  for (const [id, name, films] of HEADS.series) {
    const i = films.indexOf(slug);
    if (i < 0) continue;
    const turn = (s: string | undefined): Turn | null => (s && HEADS.films[s] ? { href: "#", title: HEADS.films[s][0] } : null);
    return { seriesId: id, seriesName: name, at: i + 1, of: films.length, prev: turn(films[i - 1]), next: turn(films[i + 1]) };
  }
  return null;
}

/** The film block's place, held at its finished height until the film's own script is here. */
export function NarratedFilmHold({ slug, band }: { slug: string; band: "bone" | "warm" }) {
  const head = HEADS.films[slug];
  if (!head) return null;
  return (
    <NarratedFilmFrame slug={slug} band={band} title={head[0]} seconds={head[1]} place={holdPlace(slug)} hold>
      {/* The player: the same box as .hv (components/hosted-video.css), which is not loaded yet. */}
      <div style={{ aspectRatio: "16 / 9", width: "100%", background: "var(--bone-muted)", border: "1px solid var(--line)", borderRadius: "var(--radius-md)" }} />
      {/* The captions switch (.hv-bar), then "Read the words". */}
      <div style={{ height: "44px", marginTop: "6px" }} />
      <div style={{ height: "44px", marginTop: "var(--s-2)" }} />
    </NarratedFilmFrame>
  );
}
