/**
 * Whether Home should hold room for its Continue row (lib/continueRow.ts),
 * decided before the row's own module loads: only the names of the keys in
 * this browser are read, against the one list in shared/continue-keys.json
 * that the static hero's head script also reads
 * (scripts/lib/home-continue-slot.mjs). Kept apart from continueRow.ts so
 * Home's first render carries none of the row's data.
 */
import CONTINUE_KEYS from "@shared/continue-keys.json";

/** The row's heading, drawn in Home's slot as well as in the row. */
export const CONTINUE_TITLE: string = CONTINUE_KEYS.title;

/** Whether this browser holds a key that can have something to continue on Home (shared/continue-keys.json). */
export function mightContinue(keys: string[]): boolean {
  return keys.some((k) => CONTINUE_KEYS.exact.includes(k) || CONTINUE_KEYS.prefix.some((p) => k.startsWith(p)));
}

/** The names of the keys this browser keeps; none when storage cannot be read. */
export function storedKeys(): string[] {
  try {
    const out: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k) out.push(k);
    }
    return out;
  } catch {
    return [];
  }
}

