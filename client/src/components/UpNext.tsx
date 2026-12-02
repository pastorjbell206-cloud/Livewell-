/**
 * "Up next": what the player offers under a film once it has played to its
 * end. The next film of the same series (its small picture, its name, its
 * length and a Play button) and the way back to the series.
 *
 * Nothing starts by itself and nothing counts down: the next film plays only
 * when Play is pressed. A film on another page is opened there and started,
 * because that press is the press of play (`playOnArrival`); a film on this
 * page is started in place (`onPlay`). Which film is next is the caller's
 * own series order, the one its previous and next links already use. A care
 * page passes nothing, so nothing is offered there.
 */
import { Link } from "wouter";
import { ArrowRight, Play } from "lucide-react";
import { clock, spokenLength } from "@/lib/filmLibrary";
import type { CardPicture } from "@/lib/filmThumbs";

export interface NextFilm {
  title: string;
  seconds: number;
  picture: CardPicture;
  /** The page the film is on, when it is not this one. */
  href?: string;
  /** Called on Play: arm the next page's player, or start the film here. */
  onPlay: () => void;
}

export default function UpNext({ next, series, back }: { next: NextFilm | null; /** The series' name. */ series: string; /** The series in the film library. */ back: string }) {
  return (
    <section className="un" aria-label={next ? "Up next" : "End of the series"} data-up-next={next ? "film" : "end"}>
      <p className="sr-only" role="status">
        {next ? `The film has ended. Up next: ${next.title}, ${spokenLength(next.seconds)}. It will not start by itself.` : `The film has ended. It is the last in ${series}.`}
      </p>
      {next ? (
        <div className="un__film">
          <span className={next.picture.height > next.picture.width ? "un__pic un__pic--tall" : "un__pic"}>
            <img {...next.picture} alt="" loading="lazy" decoding="async" />
          </span>
          <div className="un__words">
            <div className="eyebrow un__eyebrow">Up next</div>
            <p className="un__name">{next.title}</p>
            <p className="un__meta">
              <span aria-hidden="true">{clock(next.seconds)}</span>
              <span className="sr-only">{spokenLength(next.seconds)}</span>
            </p>
          </div>
        </div>
      ) : (
        <p className="un__end">That was the last film in {series}.</p>
      )}
      <div className="un__acts">
        {next &&
          (next.href ? (
            <Link href={next.href} className="btn" onClick={next.onPlay} aria-label={`Play the next film: ${next.title}`} data-up-next-play>
              <Play size={16} fill="currentColor" aria-hidden="true" /> Play
            </Link>
          ) : (
            <button type="button" className="btn" onClick={next.onPlay} aria-label={`Play the next film: ${next.title}`} data-up-next-play>
              <Play size={16} fill="currentColor" aria-hidden="true" /> Play
            </button>
          ))}
        <Link href={back} className="un__back">
          Back to the series
          <span className="sr-only">: {series}</span>
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
