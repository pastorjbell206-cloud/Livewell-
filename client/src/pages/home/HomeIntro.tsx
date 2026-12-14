/**
 * Home supplies the inline road illustration. Remove it on the same render
 * as the play button so the video is unobstructed in every motion setting.
 * The static hero in scripts/prerender-heads.mjs mirrors the initial state.
 *
 * The <video> waits under the card with preload="none", so the page loads
 * nothing heavy until someone asks. The tap on the card starts it inside the
 * tap itself (James: "I want the video to be okay, there's no glitch"): a phone
 * browser only lets a film play with sound from inside the tap, so a film that
 * mounted after the tap needed a second one on an iPhone. Every spoken line is
 * under the film, so nobody needs sound. The film and its words are
 * client/src/data/site-intro.json, made from film/livewell-welcome-2/.
 *
 * "Captions" is the same switch every other film has (lib/captions.ts: one
 * choice, kept on the device). The captions file is made from the film's own
 * timings (scripts/build-captions.mjs) and its track joins the <video> only
 * once the film has been started, so the front page asks for nothing more.
 */
import { type ReactNode, useEffect, useRef, useState } from "react";
import intro from "@/data/site-intro.json";
import { captionsFor, readCaptionsOn, saveCaptionsOn } from "@/lib/captions";
import { lengthLabel } from "@/lib/filmLength";

/** Show or hide a captions track. */
function setTrackMode(track: TextTrack, on: boolean): void {
  track.mode = on ? "showing" : "disabled";
}

/** The note under the film; the static hero writes the same words. */
export function introNote(seconds: number): string {
  return `${lengthLabel(seconds)} · Computer-generated narration`;
}

export default function HomeIntro({ children }: { children?: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const [reading] = useState(() => typeof document !== "undefined" &&
    !!document.querySelector("#lw-shell .home-film__words[open]"));
  const [started, setStarted] = useState(false);
  const [cc, setCc] = useState(readCaptionsOn);
  const label = lengthLabel(intro.seconds);
  const choose = (on: boolean) => {
    setCc(on);
    saveCaptionsOn(on);
  };

  // The track follows the choice; a choice made in the browser's own captions menu is kept as well.
  useEffect(() => {
    const tracks = video.current?.textTracks;
    const track = tracks?.[0];
    if (!started || !tracks || !track) return;
    setTrackMode(track, cc);
    const heard = () => {
      const on = track.mode === "showing";
      if (on !== cc) {
        setCc(on);
        saveCaptionsOn(on);
      }
    };
    tracks.addEventListener("change", heard);
    return () => tracks.removeEventListener("change", heard);
  }, [cc, started]);

  const play = () => {
    const v = video.current;
    setStarted(true);
    if (!v) return;
    v.controls = true;
    try {
      // Called inside the tap, so phones allow sound. If a browser still refuses,
      // the film's own controls are showing and one press starts it.
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {
      /* the controls are showing */
    }
  };

  return (
    <>
      <div className="home-film" data-home-intro>
        <div className="home-film__frame">
          <video ref={video} className="home-film__video" preload="none" playsInline controls={started} aria-label={intro.title}>
            <source src={intro.video} type="video/mp4" />
            {started && <track kind="captions" srcLang="en" label="English" src={captionsFor("films", intro.slug)} default={cc} />}
            <a href={intro.video}>Download the film</a>
          </video>
          {!started && (
            <button type="button" className="home-film__play" onClick={play} aria-label={`Play the film: ${intro.title} (${label})`}>
              <span className="home-film__card" aria-hidden="true">
                <span className="home-film__kicker">Start here</span>
                <span className="home-film__title">{intro.title}</span>
                <span className="home-film__sub">The whole site in two minutes</span>
                <span className="home-film__pill">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
                  </svg>
                  Play the welcome
                </span>
              </span>
            </button>
          )}
        </div>
        <div className="home-film__under">
          <p className="home-film__note">{introNote(intro.seconds)}</p>
          <button type="button" className="home-film__cc" aria-pressed={cc} onClick={() => choose(!cc)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="18" height="14" x="3" y="5" rx="2" ry="2" />
              <path d="M7 15h4M15 15h2M7 11h2M13 11h4" />
            </svg>
            Captions
            <span className="home-film__cc-state" aria-hidden="true">
              {cc ? "On" : "Off"}
            </span>
          </button>
          <details className="home-film__words" open={reading}>
            <summary>Read transcript</summary>
            <ol>
              {intro.lines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
          </details>
        </div>
      </div>
      {!started && children}
    </>
  );
}
