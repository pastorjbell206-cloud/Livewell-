/**
 * HostedVideo: the site's own player for a video kept in the site's video
 * store (the one-minute Shorts, the films remade from James's essays and
 * sermons). James, 2026-12-01: "Host on the site".
 *
 * Nothing of the video is asked for until play is pressed: before that there
 * is no <video> element, only the picture and a real button. It never starts
 * by itself, it plays in place on a phone (playsInline), and the browser's
 * own controls are used. Where the video was left, and that it was finished,
 * join the films' record on the device (livewell-progress-films-v1) under
 * `progressKey`, so a film is offered again from where it stopped.
 *
 * `started` is for a video the reader has just chosen by pressing its card:
 * that press is the press of play.
 */
import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { clock, noteFilmProgress, readFilmProgress, spokenLength } from "@/lib/filmLibrary";
import "./hosted-video.css";

export default function HostedVideo({
  src,
  poster,
  title,
  seconds,
  progressKey,
  vertical = false,
  started = false,
  onEnded,
  onSaved,
}: {
  src: string;
  poster: string;
  title: string;
  seconds: number;
  progressKey: string;
  vertical?: boolean;
  started?: boolean;
  onEnded?: () => void;
  /** Told whether the device kept the record (false in a private window, say). */
  onSaved?: (ok: boolean) => void;
}) {
  const [playing, setPlaying] = useState(started);
  // Where this device left the video (read once, when the player mounts).
  const [left] = useState(() => {
    const p = readFilmProgress()[progressKey];
    return p && !p.done && p.t >= 5 ? p.t : 0;
  });
  const noted = useRef(0);
  const note = (v: HTMLVideoElement, done = false) => {
    noted.current = v.currentTime;
    onSaved?.(noteFilmProgress(progressKey, v.currentTime, done));
  };

  return (
    <div className={vertical ? "hv hv--tall" : "hv"} data-hosted-video={progressKey}>
      {playing ? (
        <video
          controls
          autoPlay
          playsInline
          preload="metadata"
          poster={poster}
          aria-label={title}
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
          onEnded={(e) => {
            note(e.currentTarget, true);
            onEnded?.();
          }}
        >
          <source src={src} type="video/mp4" />
          <a href={src}>Download the video</a>
        </video>
      ) : (
        <button type="button" className="hv__start" onClick={() => setPlaying(true)} aria-label={left ? `Keep watching from ${clock(left)}: ${title}` : `Play: ${title} (${spokenLength(seconds)})`}>
          <img src={poster} alt="" loading="lazy" decoding="async" width={vertical ? 720 : 1280} height={vertical ? 1280 : 720} />
          <span className="hv__pill" aria-hidden="true">
            <Play size={18} fill="currentColor" />
            {left ? `Keep watching from ${clock(left)}` : "Play"}
          </span>
        </button>
      )}
    </div>
  );
}
