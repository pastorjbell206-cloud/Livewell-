/**
 * `data-area` on <html> names the part of the site a page belongs to (Bible
 * and belief, history, questions, life, family, the Academy, tools, essays,
 * Find Help), so the look (styles/black-and-gold.css) can treat
 * each part as it needs (Find Help stays calm). It is read from the address alone.
 */
import { doorForPath } from "./siteCatalog";

const STARTS: [string, string][] = [
  ["/academy", "academy"],
  ["/tracks", "academy"],
  ["/start", "academy"],
  ["/my-library", "academy"],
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
];

/** The part of the site an address belongs to, for its colour. */
export function areaFor(path: string): string {
  if (path === "/") return "home";
  for (const [p, a] of STARTS) if (path === p || path.startsWith(`${p}/`)) return a;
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
