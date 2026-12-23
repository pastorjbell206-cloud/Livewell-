/**
 * Where this visit began: the first page it opened and what sent it there.
 *
 * Kept in sessionStorage, so it is gone when the tab closes. It holds a path,
 * a channel and a campaign word; never an address, a name, an id, or the full
 * URL of the page the reader came from. Two things read it: the signup form
 * (Substack's own `first_url`, so its subscriber report names the page that
 * brought the reader) and the events that say a signup or a checkout began.
 *
 * The links we make carry utm_source, utm_medium and utm_campaign
 * (docs/growth/links.md has the one list of words to use).
 */
import { readStoredJSON, writeStoredJSON } from "@/lib/storage";

const KEY = "livewell-first-touch-v1";

export interface FirstTouch {
  /** The first page's address on this site, with its utm words and no others. */
  url: string;
  /** "facebook/christmas", "google.com", "direct". */
  label: string;
}

const isTouch = (x: unknown): x is FirstTouch =>
  !!x && typeof x === "object" && typeof (x as FirstTouch).url === "string" && typeof (x as FirstTouch).label === "string";

/** Lower case, and only the characters shared/storefrontCheckout.ts checkoutFrom lets through. */
const word = (s: string | null) =>
  (s ?? "").toLowerCase().includes("@") ? "" : (s ?? "").toLowerCase().replace(/[^a-z0-9_.-]+/g, "-").replace(/^[-_.]+|-+$/g, "").slice(0, 38);

export function readTouch(href: string, referrer: string): FirstTouch {
  const u = new URL(href);
  const source = word(u.searchParams.get("utm_source"));
  const campaign = word(u.searchParams.get("utm_campaign"));
  const kept = new URLSearchParams();
  for (const k of ["utm_source", "utm_medium", "utm_campaign"]) {
    const v = word(u.searchParams.get(k));
    if (v) kept.set(k, v);
  }
  let from = "";
  try {
    const r = new URL(referrer);
    if (r.host !== u.host) from = word(r.hostname.replace(/^(www|m|l|lm)\./, ""));
  } catch {
    /* no referrer: the reader typed it, or an app hid it */
  }
  const label = source ? (campaign ? `${source}/${campaign}` : source) : from || "direct";
  const qs = kept.toString();
  return { url: `${u.origin}${u.pathname}${qs ? `?${qs}` : ""}`, label };
}

const session = () => {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
};

let here: FirstTouch | null = null;

/** Note the first page of the visit. Called once, before the site draws (main.tsx). */
export function noteFirstTouch(): void {
  if (typeof window === "undefined") return;
  try {
    const store = session();
    const kept = store ? readStoredJSON<FirstTouch | null>(KEY, (x): x is FirstTouch | null => isTouch(x), null, store) : null;
    here = kept ?? readTouch(window.location.href, document.referrer);
    if (!kept && store) writeStoredJSON(KEY, here, store);
  } catch {
    /* counting never gets in a reader's way */
  }
}

export function firstTouch(): FirstTouch | null {
  if (!here) noteFirstTouch();
  return here;
}

export const firstTouchLabel = (): string => firstTouch()?.label ?? "direct";

/** For tests. */
export function forgetFirstTouch(): void {
  here = null;
}
