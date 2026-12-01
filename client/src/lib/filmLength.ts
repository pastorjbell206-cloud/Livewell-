/**
 * A film's length in plain words. Kept by itself, with no data beside it, so
 * the front page's welcome film (pages/home/HomeIntro.tsx) can say its length
 * without loading every film's spoken words: importing this from
 * components/NarratedFilmBody.tsx put that whole file in the site's first
 * script.
 */

/** "1 minute 25 seconds", said plainly. */
export function lengthLabel(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const mins = m ? `${m} minute${m === 1 ? "" : "s"}` : "";
  const secs = s ? `${s} second${s === 1 ? "" : "s"}` : "";
  return [mins, secs].filter(Boolean).join(" ");
}
