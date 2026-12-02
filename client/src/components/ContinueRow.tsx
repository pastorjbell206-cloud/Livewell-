/**
 * "Continue where you left off": one quiet row of what this device has begun
 * (lib/continueRow.ts), each a single tap back to where it was left. Home
 * draws it at the top of its hero, My Library under its title. Nothing at all
 * when there is nothing to continue, so a first-time visitor never sees it.
 *
 * Its height is fixed (.lw-continue in index.css) and the cards sit in one
 * line that scrolls sideways inside the row on a narrow screen, so Home can
 * hold its room before the row's module arrives and nothing under it moves.
 */
import { useState } from "react";
import { Link } from "wouter";

import { CONTINUE_TITLE } from "@/lib/continueHint";
import { continueItems, type ContinueRowItem } from "@/lib/continueRow";
import { localISODate } from "@/lib/familyYear";
import { followHash } from "@/lib/followHash";

export default function ContinueRow({ devotion = false, className = "" }: { devotion?: boolean; className?: string }) {
  // Read once, on the first render, from this browser: never during the prerender.
  const [items] = useState<ContinueRowItem[]>(() => continueItems({ devotion, today: localISODate() }));
  if (!items.length) return null;
  return (
    <nav className={`lw-continue ${className}`.trim()} aria-labelledby="lw-continue-title" data-testid="continue-row">
      <p id="lw-continue-title" className="lw-continue__title">
        {CONTINUE_TITLE}
      </p>
      <ul className="lw-continue__list">
        {items.map((it) => (
          <li key={it.href}>
            <Link href={it.href} className="lw-continue__item" onClick={() => followHash(it.href)}>
              <span className="lw-continue__kind">{it.kind}</span>
              <span className="lw-continue__name">{it.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
