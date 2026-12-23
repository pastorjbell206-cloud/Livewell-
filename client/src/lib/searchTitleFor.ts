/**
 * A page's search title: the short one in searchTitles.json when the page's
 * own heading is too long for a search result, else the heading itself. The
 * heading on the page never changes. scripts/prerender-heads.mjs reads the
 * same file, so the browser and the prerendered head agree.
 */
import SEARCH_TITLES from "./searchTitles.json";

export function searchTitleFor(path: string, heading: string): string {
  return (SEARCH_TITLES as Record<string, string>)[path] ?? heading;
}
