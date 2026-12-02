/**
 * Follow along: the words under a film, live. While the film plays, the line
 * being spoken is quietly marked; pressing a line (or its small "play from"
 * button, which is the keyboard's and a screen reader's way in) plays the
 * film from that line. The lines stay ordinary text: they can be selected
 * and copied, and selecting never starts the film.
 *
 * The times come from the film's own captions file (lib/followAlong.ts),
 * asked for only once the words are open. Until it arrives, or if it cannot
 * be read, the words are exactly the list they were.
 *
 * Once the film has started, the words sit in a box of their own that can be
 * scrolled, so the film stays in sight above them. The box follows the line
 * being spoken, and only the box: the page is never moved. It stops
 * following for a few seconds whenever the reader scrolls or touches it.
 *
 * One hook serves the narrated films, the Shorts and the remade films
 * (NarratedFilmBody, ShortAnswers, RemakeWatch); each keeps its own markup.
 */
import { useCallback, useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { Download, Play } from "lucide-react";
import type { HostedVideoHandle } from "@/components/HostedVideo";
import { firstWords, followMap, lineAt, wordsAsText, wordsFileName, type FollowMap, type WordsPart } from "@/lib/followAlong";
import { clock } from "@/lib/filmLibrary";

/** How long the box leaves the reader alone after they scroll or touch it. */
const HANDS_OFF_MS = 4000;

export interface Follow {
  /** Give to HostedVideo as `handle`. */
  player: RefObject<HostedVideoHandle | null>;
  /** Give to HostedVideo as `onTime`. */
  onTime: (seconds: number) => void;
  /** Spread on the element that holds the lines. */
  box: {
    ref: (el: HTMLElement | null) => void;
    "data-fw": "live" | "still";
    onWheel: () => void;
    onTouchMove: () => void;
    onPointerDown: () => void;
    onKeyDown: () => void;
  };
  /** Spread on line `i`'s own element. */
  line: (i: number) => {
    "data-fw-line": number;
    "data-fw-can"?: "";
    "aria-current"?: "true";
    onClick?: (e: MouseEvent<HTMLElement>) => void;
  };
  /** The second line `i` starts, or null when it has no time (yet). */
  startOf: (i: number) => number | null;
  playFrom: (i: number) => void;
}

/**
 * @param captions the film's captions file; also what tells one film from the next
 * @param lines every line under the film, in order (a steady array: memo it)
 * @param open whether the words are showing
 */
export function useFollowWords(captions: string, lines: string[] | undefined, open: boolean): Follow {
  const player = useRef<HostedVideoHandle | null>(null);
  const box = useRef<HTMLElement | null>(null);
  const hands = useRef(0);
  // Each is held with the film it belongs to, so the next film starts with none of it.
  const [got, setGot] = useState<{ of: string; map: FollowMap } | null>(null);
  const [at, setAt] = useState<{ of: string; line: number } | null>(null);
  const map = got?.of === captions ? got.map : null;
  const now = at?.of === captions ? at.line : -1;
  const live = at?.of === captions;
  const mapRef = useRef(map);
  useEffect(() => {
    mapRef.current = map;
  }, [map]);

  useEffect(() => {
    if (!open || !lines?.length || map) return;
    let on = true;
    fetch(captions)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((vtt) => on && setGot({ of: captions, map: followMap(vtt, lines) }))
      // Without its times a film's words are the plain list they always were.
      .catch(() => {});
    return () => {
      on = false;
    };
  }, [open, captions, lines, map]);

  const onTime = useCallback(
    (seconds: number) => {
      const m = mapRef.current;
      const line = m ? lineAt(m.cues, m.at, seconds) : -1;
      setAt((was) => (was && was.of === captions && was.line === line ? was : { of: captions, line }));
    },
    [captions],
  );

  // Keep the spoken line in sight inside the box. Never the page.
  useEffect(() => {
    const el = box.current;
    if (!open || now < 0 || !el || el.scrollHeight <= el.clientHeight + 1) return;
    if (Date.now() - hands.current < HANDS_OFF_MS) return;
    const line = el.querySelector<HTMLElement>(`[data-fw-line="${now}"]`);
    if (!line) return;
    const top = line.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;
    const calm = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo?.({ top: Math.max(0, top - el.clientHeight * 0.3), behavior: calm ? "auto" : "smooth" });
  }, [now, open]);

  const startOf = (i: number) => map?.starts[i] ?? null;
  const playFrom = (i: number) => {
    const t = startOf(i);
    if (t === null) return;
    // Mark it at once; the film's own clock confirms it a moment later.
    setAt({ of: captions, line: i });
    player.current?.playFrom(t);
  };
  const touched = () => {
    hands.current = Date.now();
  };
  const setBox = useCallback((el: HTMLElement | null) => {
    box.current = el;
  }, []);

  return {
    player,
    onTime,
    box: { ref: setBox, "data-fw": live ? "live" : "still", onWheel: touched, onTouchMove: touched, onPointerDown: touched, onKeyDown: touched },
    line: (i) => ({
      "data-fw-line": i,
      ...(startOf(i) !== null
        ? {
            "data-fw-can": "" as const,
            onClick: (e: MouseEvent<HTMLElement>) => {
              // A link or button in the line does its own work; so does selecting words to copy.
              if ((e.target as HTMLElement).closest("a,button")) return;
              if (window.getSelection()?.toString()) return;
              playFrom(i);
            },
          }
        : {}),
      ...(now === i ? { "aria-current": "true" as const } : {}),
    }),
    startOf,
    playFrom,
  };
}

/** The small button at the end of a line: its time, and "Play from: <its first words>". Nothing for a line with no time. */
export function PlayFrom({ follow, i, text }: { follow: Follow; i: number; text: string }) {
  const t = follow.startOf(i);
  if (t === null) return null;
  return (
    <>
      {" "}
      <button type="button" className="fw-play" aria-label={`Play from: ${firstWords(text)}`} onClick={() => follow.playFrom(i)}>
        <Play size={11} fill="currentColor" aria-hidden="true" />
        {clock(t)}
      </button>
    </>
  );
}

/**
 * "Download the words": the lines already under the film, as a plain text
 * file made in the browser. Nothing is asked of the site.
 */
export function WordsDownload({ title, parts }: { title: string; parts: WordsPart[] }) {
  const save = () => {
    const address = `${window.location.origin}${window.location.pathname}`;
    const href = URL.createObjectURL(new Blob([wordsAsText(title, address, parts)], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = wordsFileName(title);
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  };
  return (
    <button type="button" className="fw-save no-print" onClick={save}>
      <Download size={16} strokeWidth={1.75} aria-hidden="true" />
      <span className="fw-save__name">Download the words</span>
      <span className="fw-save__kind">(text file)</span>
    </button>
  );
}
