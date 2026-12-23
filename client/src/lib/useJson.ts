/**
 * useJson: load one of the site's own JSON files for a page, and say which of
 * four things is true: still loading, here, not on the site, or did not arrive.
 *
 * The last two are different sentences to a reader. "That guide is not here
 * yet" is true of a wrong address (the server answers 404) and false of a
 * dropped connection, which gets <LoadFailed> and a way to try again.
 *
 * The answer is tagged with the address it belongs to, so a new address shows
 * as loading at once and a slow old answer never lands on it.
 */
import { useCallback, useEffect, useState } from "react";

type Outcome<T> = { key: string; data: T | null; state: "ready" | "missing" | "failed" };

export interface JsonLoad<T> {
  data: T | null;
  /** The server says there is no such file. */
  missing: boolean;
  /** It exists, or may; it did not arrive. */
  failed: boolean;
  retry: () => void;
}

export function useJson<T>(url: string | null | undefined, isShape?: (x: unknown) => boolean): JsonLoad<T> {
  const [nonce, setNonce] = useState(0);
  const [outcome, setOutcome] = useState<Outcome<T> | null>(null);
  const key = `${url ?? ""}#${nonce}`;

  useEffect(() => {
    if (!url) return;
    let live = true;
    const settle = (data: T | null, state: Outcome<T>["state"]) => {
      if (live) setOutcome({ key, data, state });
    };
    fetch(url)
      .then(async (res) => {
        if (res.status === 404) return settle(null, "missing");
        if (!res.ok) return settle(null, "failed");
        const data: unknown = await res.json();
        if (!data || (isShape && !isShape(data))) return settle(null, "failed");
        settle(data as T, "ready");
      })
      .catch(() => settle(null, "failed"));
    return () => {
      live = false;
    };
    // isShape is a module-level guard at every call site; the address decides.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const now = outcome && outcome.key === key ? outcome : null;
  const retry = useCallback(() => setNonce((n) => n + 1), []);
  return { data: now?.data ?? null, missing: now?.state === "missing", failed: now?.state === "failed", retry };
}
