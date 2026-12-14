/**
 * HostedVideo: the site's own player for a video kept in the site's video
 * store (the narrated films, the one-minute Shorts, the films remade from
 * James's essays and sermons). James, 2026-12-01: "Host on the site".
 *
 * Nothing of the video is asked for until play is pressed: before that there
 * is no <video> element, only the picture and a real button. It never starts
 * by itself, it plays in place on a phone (playsInline), and the browser's
 * own controls are used. Where the video was left, and that it was finished,
 * join the films' record on the device (livewell-progress-films-v1) under
 * `progressKey`, so a film is offered again from where it stopped.
 *
 * `captions` is the film's WebVTT file (lib/captions.ts). It is attached as
 * a real captions track when the video element is made, and the button under
 * the film turns it on and off; the choice is kept on the device and follows
 * the browser's own captions menu too.
 *
 * `after` is what to offer once the film has played to its end ("Up next",
 * components/UpNext.tsx); it is taken away again if the film is replayed.
 *
 * `started` is for a video the reader has just chosen by pressing its card:
 * that press is the press of play.
 *
 * `posterSet` offers the picture before play in a smaller size as well
 * (lib/filmThumbs.ts), so a phone need not load the full poster.
 *
 * `handle` and `onTime` are for the words under a film (components/
 * FollowWords.tsx): `onTime` hears where the film is, and `handle.playFrom`
 * plays it from a given second. Pressing a line is a press of play, so on a
 * film not yet started it makes the video element as the play button does.
 */
import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { Captions, Play } from "lucide-react";
import { readCaptionsOn, saveCaptionsOn } from "@/lib/captions";
import { clock, noteFilmProgress, readFilmProgress, spokenLength } from "@/lib/filmLibrary";
import type { PosterSet } from "@/lib/filmThumbs";
import "./hosted-video.css";

/** Show or hide a captions track. */
function setTrackMode(track: TextTrack, on: boolean): void {
  track.mode = on ? "showing" : "disabled";
}

export interface HostedVideoHandle {
  /** Play the film from this second. */
  playFrom(seconds: number): void;
}

export default function HostedVideo({
  src,
  poster,
  posterSet,
  title,
  seconds,
  progressKey,
  captions,
  playLabel = "Play",
  vertical = false,
  started = false,
  after,
  onEnded,
  onSaved,
  handle,
  onTime,
}: {
  src: string;
  poster: string;
  /** Smaller copies of the poster, where the store holds them. */
  posterSet?: PosterSet;
  title: string;
  seconds: number;
  progressKey: string;
  /** The film's captions file. */
  captions?: string;
  /** The words on the play button. */
  playLabel?: string;
  vertical?: boolean;
  started?: boolean;
  /** Shown under the film once it has ended. */
  after?: ReactNode;
  onEnded?: () => void;
  /** Told whether the device kept the record (false in a private window, say). */
  onSaved?: (ok: boolean) => void;
  handle?: Ref<HostedVideoHandle>;
  /** Told where the film is, in seconds, as it plays and when it is moved. */
  onTime?: (seconds: number) => void;
}) {
  const [playing, setPlaying] = useState(started);
  // Where this device left the video (read once, when the player mounts).
  const [left] = useState(() => {
    const p = readFilmProgress()[progressKey];
    return p && !p.done && p.t >= 5 ? p.t : 0;
  });
  const [ended, setEnded] = useState(false);
  const [cc, setCc] = useState(readCaptionsOn);
  const [ccKept, setCcKept] = useState(true);
  const video = useRef<HTMLVideoElement>(null);
  const noted = useRef(0);
  /** A second asked for before the video element existed. */
  const from = useRef<number | null>(null);
  useImperativeHandle(
    handle,
    () => ({
      playFrom(seconds: number) {
        const v = video.current;
        if (!v) {
          from.current = seconds;
          setPlaying(true);
          return;
        }
        v.currentTime = seconds;
        // Inside the press, so a phone allows it; if one refuses, the film's own controls are showing.
        v.play()?.catch(() => {});
      },
    }),
    [],
  );
  const note = (v: HTMLVideoElement, done = false) => {
    noted.current = v.currentTime;
    onSaved?.(noteFilmProgress(progressKey, v.currentTime, done));
  };
  const choose = (on: boolean) => {
    setCc(on);
    setCcKept(saveCaptionsOn(on));
  };

  // The track follows the choice; a choice made in the browser's own captions menu is kept as well.
  useEffect(() => {
    const tracks = video.current?.textTracks;
    const track = tracks?.[0];
    if (!tracks || !track) return;
    setTrackMode(track, cc);
    const heard = () => {
      const on = track.mode === "showing";
      if (on !== cc) choose(on);
    };
    tracks.addEventListener("change", heard);
    return () => tracks.removeEventListener("change", heard);
  }, [cc, playing]);

  return (
    <div className={vertical ? "hv-wrap hv-wrap--tall" : "hv-wrap"} data-hosted-video={progressKey}>
      <div className={vertical ? "hv hv--tall" : "hv"}>
        {playing ? (
          <video
            ref={video}
            controls
            autoPlay
            playsInline
            preload="metadata"
            poster={poster}
            aria-label={title}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              if (from.current !== null) v.currentTime = Math.min(from.current, Math.max(0, v.duration - 1));
              else if (left && left < v.duration - 5) v.currentTime = left;
              from.current = null;
            }}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (Math.abs(v.currentTime - noted.current) >= 5) note(v);
              onTime?.(v.currentTime);
            }}
            onSeeked={(e) => onTime?.(e.currentTarget.currentTime)}
            onPause={(e) => {
              if (!e.currentTarget.ended) note(e.currentTarget);
            }}
            onPlay={() => setEnded(false)}
            onEnded={(e) => {
              note(e.currentTarget, true);
              setEnded(true);
              onEnded?.();
            }}
          >
            <source src={src} type="video/mp4" />
            {captions && <track kind="captions" srcLang="en" label="English" src={captions} default={cc} />}
            <a href={src}>Download the video</a>
          </video>
        ) : (
          <button type="button" className="hv__start" onClick={() => setPlaying(true)} aria-label={left ? `${playLabel.replace(/^Play/, "Keep watching")} from ${clock(left)}: ${title}` : `${playLabel}: ${title} (${spokenLength(seconds)})`}>
            <img
              key={poster}
              src={poster} {...posterSet} alt="" loading="lazy" decoding="async"
              width={vertical ? 720 : 1280} height={vertical ? 1280 : 720}
              onError={({ currentTarget: image }) => {
                // Retry the original once if a responsive thumbnail is unavailable.
                // A missing poster must never block playback or collapse the frame.
                if (image.srcset && image.currentSrc !== image.src) {
                  image.removeAttribute("srcset");
                  image.removeAttribute("sizes");
                } else {
                  image.style.visibility = "hidden";
                }
              }}
              onLoad={({ currentTarget: image }) => { image.style.visibility = ""; }}
            />
            <span className="hv__pill" aria-hidden="true">
              <Play size={18} fill="currentColor" />
              {left ? `Keep watching from ${clock(left)}` : playLabel}
            </span>
          </button>
        )}
      </div>
      {captions && (
        <div className="hv-bar">
          <button type="button" className="hv-cc" aria-pressed={cc} onClick={() => choose(!cc)} data-captions={cc ? "on" : "off"}>
            <Captions size={18} strokeWidth={1.75} aria-hidden="true" />
            Captions
            <span className="hv-cc__state" aria-hidden="true">
              {cc ? "On" : "Off"}
            </span>
          </button>
          {!ccKept && <span className="hv-bar__note">Couldn't save to this browser. This choice will not survive a reload.</span>}
        </div>
      )}
      {ended && after}
    </div>
  );
}
