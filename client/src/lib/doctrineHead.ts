/**
 * A Study Bible doctrine page's search description. The prerender
 * (scripts/prerender-heads.mjs) first cuts a long summary to about 158
 * characters at a whole word, then capDescription in SEOMeta brings it to
 * 155. The page must pass this same trimmed string, or the browser and the
 * prerendered head disagree (the canon study did: the page used only the
 * first sentence).
 */
export function doctrineSearchDescription(summary: string, n = 158): string {
  const x = String(summary ?? "").replace(/\s+/g, " ").trim();
  return x.length > n ? `${x.slice(0, n - 1).replace(/\s+\S*$/, "")}…` : x;
}
