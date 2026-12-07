/**
 * The redesign's three looks (Round 1, 2026-12-07), for James to choose from.
 *
 * A look is a set of tokens and a few rules in styles/looks.css, switched on by
 * `data-look` on <html>. Each preview branch writes its own look into
 * client/index.html; on a preview, `?look=a|b|c` shows another one for the rest
 * of the visit, so all three can be compared on one phone. On the live site,
 * which has no `data-look`, none of this does anything.
 *
 * `data-area` names the part of the site a page belongs to (Bible, History,
 * Questions, Life, Family, Academy, Tools, Help ...), so a look can give each
 * part its own colour. It is read from the address alone.
 */
import { doorForPath } from "./siteCatalog";

export const LOOKS = ["a", "b", "c"] as const;
export type Look = (typeof LOOKS)[number];
export const LOOK_NAMES: Record<Look, string> = { a: "Daylight", b: "Night reel", c: "Stained glass" };
const KEY = "livewell-look-preview";
const isLook = (x: unknown): x is Look => typeof x === "string" && (LOOKS as readonly string[]).includes(x);

/** Apply `?look=` (kept for the visit) over the branch's own look. */
export function applyLook(): void {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  if (!html.dataset.look) return; // the live site: no looks at all
  try {
    const q = new URLSearchParams(window.location.search).get("look");
    if (isLook(q)) sessionStorage.setItem(KEY, q);
    const kept = sessionStorage.getItem(KEY);
    if (isLook(kept)) html.dataset.look = kept;
  } catch {
    /* storage refused: the branch's own look stays */
  }
}

export function currentLook(): Look | null {
  if (typeof document === "undefined") return null;
  const l = document.documentElement.dataset.look;
  return isLook(l) ? l : null;
}

export function chooseLook(l: Look): void {
  try {
    sessionStorage.setItem(KEY, l);
  } catch {
    /* the attribute still changes for this page */
  }
  document.documentElement.dataset.look = l;
}

const STARTS: [string, string][] = [
  ["/academy", "academy"],
  ["/tracks", "academy"],
  ["/start", "academy"],
  ["/help", "help"],
  ["/family", "family"],
  ["/life", "live"],
  ["/study/bible/doctrines", "know"],
  ["/theology/doctrine", "know"],
  ["/resources/creeds", "why"],
  ["/theology/history", "why"],
  ["/theology/traditions", "why"],
  ["/answers", "questions"],
  ["/questions", "questions"],
  ["/topics", "questions"],
  ["/skeptics", "questions"],
  ["/study", "know"],
  ["/my-library", "academy"],
];

/** The part of the site an address belongs to, for its colour. */
export function areaFor(path: string): string {
  if (path === "/") return "home";
  for (const [p, a] of STARTS) if (path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}#`)) return a;
  const door = doorForPath(path);
  if (door === "bible") return "know";
  if (door === "history") return "why";
  if (door === "questions") return "questions";
  if (door === "tools") return "tools";
  if (door === "essays" || door === "about") return "essays";
  if (door === "family") return "family";
  return "home";
}

export function markArea(path: string): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.area = areaFor(path);
}
