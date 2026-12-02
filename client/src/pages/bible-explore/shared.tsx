/**
 * Parts the four cross-book pages share (/study/timeline, /study/atlas,
 * /study/words, /study/hard-passages): the note that says which books a page
 * does not hold yet, the row of chips that narrows a page to a testament,
 * and the row that opens a book or a group in place (Fold, useFolds).
 */
import { startTransition, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { nameList } from "@/lib/bibleExplore";

export type Testament = "all" | "OT" | "NT";

export const TESTAMENTS: [Testament, string][] = [
  ["all", "The whole Bible"],
  ["OT", "Old Testament"],
  ["NT", "New Testament"],
];

/** Which books this page does not hold yet, said plainly and out of the way. */
export function NotYet({ without, what }: { without: string[]; what: string }) {
  if (!without.length) return null;
  return (
    <details className="bx-notyet">
      <summary>
        {without.length} of the 66 books are not here yet
      </summary>
      <p>
        {nameList(without)}. Their book pages have no {what} yet. They join this page when they do.
      </p>
    </details>
  );
}

export function TestamentChips({ value, onChange }: { value: Testament; onChange: (t: Testament) => void }) {
  return (
    <div className="bk-tl__chips bx-chips" role="group" aria-label="Part of the Bible">
      {TESTAMENTS.map(([k, label]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>
          {label}
        </button>
      ))}
    </div>
  );
}

/**
 * False for the first paint, then true. A page of several hundred entries
 * draws its top and its first group at once and the rest straight after, in
 * a transition the browser can interrupt, so a phone is never held up by the
 * whole list (the long task that drawing it in one go cost).
 */
export function useStaged(): boolean {
  const [all, setAll] = useState(false);
  useEffect(() => {
    startTransition(() => setAll(true));
  }, []);
  return all;
}

/**
 * Go to a heading further down a long page and put the keyboard there. The
 * far lists are laid out only as they near the screen (.bx-far), so the
 * heading's place can move while the page gets there; this looks again for a
 * few frames until it has stopped moving.
 */
export function jumpTo(id: string) {
  if (!document.getElementById(id)) return;
  window.history.replaceState(null, "", `#${id}`);
  const UNDER_MASTHEAD = 90;
  let tries = 0;
  let steady = 0;
  const go = () => {
    // The page may be gone before the last look (a reader who left; a test that ended).
    if (typeof window === "undefined" || typeof document === "undefined") return;
    // Found afresh each time: a prerendered page's own heading is swapped for the real page's
    // while this is still looking, and the one found first would be left behind with it.
    const el = document.getElementById(id);
    if (!el) {
      if (++tries < 20) window.setTimeout(go, 60);
      return;
    }
    const off = el.getBoundingClientRect().top - UNDER_MASTHEAD;
    // At once: the page's own smooth scrolling would never settle while the lists above are still finding their height.
    if (Math.abs(off) > 2) {
      steady = 0;
      window.scrollTo({ top: window.scrollY + off, behavior: "instant" as ScrollBehavior });
    } else steady++;
    if (++tries < 20 && steady < 3) window.setTimeout(go, 60);
    else el.focus({ preventScroll: true });
  };
  go();
}

/** A link's click handler for jumpTo: a plain click only, so a new tab still works. */
export const onJump = (id: string) => (e: { preventDefault: () => void; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean }) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  jumpTo(id);
};

/**
 * One book or group of a long list, as a row that opens in place: its name,
 * how many entries it holds, and a real button (aria-expanded). What it holds
 * is drawn only while it is open. The heading keeps the group's id, so a link
 * to "#<id>" still lands on it.
 */
export function Fold({
  id,
  level = 2,
  title,
  count,
  bar,
  open,
  onToggle,
  children,
}: {
  id: string;
  level?: 2 | 3;
  title: ReactNode;
  /** "38 passages": said on the row, open or closed. */
  count: ReactNode;
  /** A small drawing between the name and the count (the timeline's bar). */
  bar?: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const H = `h${level}` as "h2" | "h3";
  return (
    <section className="bx-fold" data-open={open || undefined}>
      <H className="bx-fold__h" id={id} tabIndex={-1}>
        <button type="button" aria-expanded={open} aria-controls={`${id}-in`} onClick={onToggle}>
          <span className="bx-fold__name">{title}</span>
          {bar}
          <span className="bx-fold__n">{count}</span>
          <ChevronDown aria-hidden="true" size={20} strokeWidth={1.75} />
        </button>
      </H>
      {open && (
        <div className="bx-fold__in" id={`${id}-in`}>
          {children}
        </div>
      )}
    </section>
  );
}

/**
 * Which rows of a page are open. One is open to begin with (`first`, else the
 * first row shown); with `openAll` (a search, or one book chosen) every row
 * shown is open, so what was looked for is never left behind a closed row.
 * What the reader opens or closes by hand is kept for as long as the page is.
 *
 * `reveal(id)` opens the row that holds an address further down the page and
 * goes there; a "#id" in the page's own address does the same when the page
 * arrives and whenever it changes. `groupOf` says which row holds an entry's
 * id (a row's own id needs no telling).
 */
export function useFolds(ids: string[], { openAll = false, first, groupOf }: { openAll?: boolean; first?: string; groupOf?: (id: string) => string | undefined } = {}) {
  const [picked, setPicked] = useState<{ one: Record<string, boolean>; all: Record<string, boolean> }>({ one: {}, all: {} });
  const [going, setGoing] = useState<{ id: string; n: number } | null>(null);
  const mode = openAll ? "all" : "one";
  const start = first && ids.includes(first) ? first : ids[0];
  const isOpen = (id: string) => picked[mode][id] ?? (openAll || id === start);
  const set = (id: string, open: boolean) => setPicked((p) => ({ ...p, [mode]: { ...p[mode], [id]: open } }));
  const toggle = (id: string) => set(id, !isOpen(id));

  // The newest ids and finder, for the listener below, which is set once.
  const now = useRef({ ids, groupOf });
  useEffect(() => {
    now.current = { ids, groupOf };
  });

  const reveal = useCallback((id: string) => {
    const row = now.current.ids.includes(id) ? id : now.current.groupOf?.(id);
    if (!row) return false;
    setPicked((p) => ({ one: { ...p.one, [row]: true }, all: { ...p.all, [row]: true } }));
    setGoing((g) => ({ id, n: (g?.n ?? 0) + 1 }));
    return true;
  }, []);

  // Once the row is open and drawn, go to the address inside it.
  useEffect(() => {
    if (going) jumpTo(going.id);
  }, [going]);

  useEffect(() => {
    const follow = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) reveal(id);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [reveal]);

  /** A link's click handler: a plain click opens the row and goes there; a new tab still works. */
  const onReveal = (id: string) => (e: { preventDefault: () => void; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean }) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (reveal(id)) e.preventDefault();
  };

  return { isOpen, toggle, reveal, onReveal };
}
