/**
 * Three numbered steps under the headline: what LiveWell is for, in the headline's
 * and the welcome film's own words (James, 2026-12-01: "to know what you believe,
 * to understand why, and how to learn to live it well"). Step 2 opens Church
 * history, the roots: the course, the creeds and the traditions.
 * Each step opens a room the catalogue already has, by its own name and its own
 * one line, so a page keeps one name everywhere. Each stands under a large
 * drawing on its own ground (James chose this look on 2026-12-23). The steps are
 * client/src/data/home-steps.json; scripts/prerender-heads.mjs writes the same
 * list, with the grounds empty, into the static hero.
 */
import { Link } from "wouter";
import steps from "@/data/home-steps.json";
import Plate, { type PlateName } from "@/components/art/Plate";
import { entryById } from "@/lib/siteCatalog";

const STEP_KEYS = ["know", "why", "live"] as const;

const STEP_ART: { plate: PlateName; tone: string }[] = [
  { plate: "book", tone: "blue" },
  { plate: "basilica", tone: "olive" },
  { plate: "house", tone: "clay" },
];

export function homeSteps() {
  return steps.map((s, i) => {
    const room = entryById(s.room);
    if (!room) throw new Error(`home-steps.json: no room "${s.room}" in the catalogue`);
    return { step: s.step, name: room.name, line: room.line ?? "", href: room.href, key: STEP_KEYS[i] ?? "know", ...(STEP_ART[i] ?? STEP_ART[0]) };
  });
}

export default function HomeSteps() {
  return (
    <ol className="hero-steps">
      {homeSteps().map((s, i) => (
        <li key={s.href} data-step={s.key}>
          <Link href={s.href} className="hero-step">
            <span className={`hero-step__art lw-ground lw-ground--${s.tone}`} aria-hidden="true">
              <Plate name={s.plate} decorative />
            </span>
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
