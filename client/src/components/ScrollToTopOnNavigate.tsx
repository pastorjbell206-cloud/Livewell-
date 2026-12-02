/**
 * A new page starts at its top.
 *
 * wouter moves with pushState, which leaves the window where it was. Between
 * two different page components that went unnoticed, because the old page
 * left and the short loading state pulled the window up. But a history
 * lesson, an Honest Answer, a question, a track session and a Bible chapter
 * stay mounted while only the slug changes, so "Next" at the foot of one
 * opened the next thousands of pixels down.
 *
 * So, once, for every route: when a reader goes forward to a different path,
 * put the window at the top before the new page is painted. Left alone:
 *   - Back and Forward (the browser puts the reader where they were; see
 *     the second half of this file for the one case it can't),
 *   - a move that only replaces the address (a redirect, a page keeping its
 *     own state in the address),
 *   - an address with a #part (lib/followHash.ts brings that part into view;
 *     ?short=<id>#short-answers and #film are of this kind),
 *   - a change of ?query or #hash alone, which never changes the path.
 *
 * Back to a page that loads its words again (a history lesson) found the
 * page still short, so the browser stopped part of the way down: back from
 * lesson 2 to the foot of lesson 1 landed at 1,114px, not 10,049. This file
 * also remembers how far down each visit was and, after Back or Forward,
 * finishes the browser's work once the page is long enough. It lets go the
 * moment the reader scrolls, touches or presses a key, and after five seconds.
 */
import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "wouter";

/** How far down each visit was, for this load of the site. */
const depth = new Map<string, number>();

/** One visit in the tab's history: the browser's own key for it, else its address. */
function visitKey(): string {
  const nav = (window as unknown as { navigation?: { currentEntry?: { key?: string } | null } }).navigation;
  return nav?.currentEntry?.key ?? window.location.pathname + window.location.search;
}

const INPUTS = ["wheel", "touchmove", "keydown", "mousedown"] as const;

/** After Back or Forward: reach the remembered depth once the page is long enough to hold it. */
function finishRestore(top: number, done: () => void): () => void {
  let over = false;
  let timer = 0;
  const stop = () => {
    if (over) return;
    over = true;
    window.clearTimeout(timer);
    for (const e of INPUTS) window.removeEventListener(e, stop);
    done();
  };
  for (const e of INPUTS) window.addEventListener(e, stop, { passive: true });
  const started = Date.now();
  const tick = () => {
    if (over) return;
    const room = document.documentElement.scrollHeight - window.innerHeight;
    if (room >= top) {
      if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, left: 0, behavior: "instant" });
      // A page still filling in can move once more; look again a little later, then stop.
      if (Date.now() - started > 1200) return stop();
    }
    if (Date.now() - started > 5000) return stop();
    timer = window.setTimeout(tick, 100);
  };
  timer = window.setTimeout(tick, 0);
  return stop;
}

export default function ScrollToTopOnNavigate() {
  const [path] = useLocation();
  const shown = useRef(path);
  // The path the last Back, Forward or replace arrived at, until it is drawn.
  const leaveAlone = useRef<string | null>(null);

  useEffect(() => {
    let restoring: (() => void) | null = null;
    const note = () => {
      leaveAlone.current = window.location.pathname;
    };
    const remember = () => {
      if (!restoring) depth.set(visitKey(), window.scrollY);
    };
    const popped = () => {
      note();
      restoring?.();
      const top = depth.get(visitKey());
      if (top === undefined || window.location.hash.length > 1) return;
      restoring = finishRestore(top, () => {
        restoring = null;
      });
    };
    window.addEventListener("popstate", popped);
    window.addEventListener("replaceState", note); // wouter's own event for history.replaceState
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      restoring?.();
      window.removeEventListener("popstate", popped);
      window.removeEventListener("replaceState", note);
      window.removeEventListener("scroll", remember);
    };
  }, []);

  useLayoutEffect(() => {
    if (shown.current === path) return;
    shown.current = path;
    const kept = leaveAlone.current === window.location.pathname;
    leaveAlone.current = null;
    if (kept || window.location.hash.length > 1) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" }); // a new page, not a glide up through the last one
  }, [path]);

  return null;
}
