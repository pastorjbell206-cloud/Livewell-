/**
 * Three numbered steps under the headline: what LiveWell is for, in the headline's
 * and the welcome film's own words (James, 2026-12-01: "to know what you believe,
 * to understand why, and how to learn to live it well"). Step 2 opens Church
 * history, the roots: the course, the creeds and the traditions.
 * Each step opens a room the catalogue already has, by its own name and its own
 * one line, so a page keeps one name everywhere. Each carries a still from a
 * film that teaches it (the film's own small picture, film-thumbs.json), so the
 * step has a face (redesign, 2026-12-07). The steps are
 * client/src/data/home-steps.json; scripts/prerender-heads.mjs writes the same
 * list into the static hero.
 */
import { Link } from "wouter";
import steps from "@/data/home-steps.json";
import thumbs from "@/data/film-thumbs.json";
import { entryById } from "@/lib/siteCatalog";

const STEP_KEYS = ["know", "why", "live"] as const;

/** The film still for a step, only when that film's small picture exists. */
export function stepPicture(film: string | undefined): string | null {
  if (!film || !thumbs.films.includes(film)) return null;
  return `${thumbs.host}/films/${film}-thumb.jpg`;
}

export function homeSteps() {
  return steps.map((s, i) => {
    const room = entryById(s.room);
    if (!room) throw new Error(`home-steps.json: no room "${s.room}" in the catalogue`);
    return { step: s.step, name: room.name, line: room.line ?? "", href: room.href, key: STEP_KEYS[i] ?? "know", picture: stepPicture((s as { film?: string }).film) };
  });
}

export default function HomeSteps() {
  return (
    <ol className="hero-steps">
      {homeSteps().map((s, i) => (
        <li key={s.href} data-step={s.key}>
          <Link href={s.href} className="hero-step">
            {s.picture && (
              <span className="hero-step__art" aria-hidden="true">
                <img src={s.picture} alt="" width={480} height={270} loading="lazy" decoding="async" />
              </span>
            )}
            <span className="hero-step__n" aria-hidden="true">
              {i + 1}
            </span>
            <span className="hero-step__body">
              <span className="hero-step__t">{s.step}</span>
              <span className="hero-step__r">{s.name}</span>
              {s.line && <span className="hero-step__l">{s.line}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
