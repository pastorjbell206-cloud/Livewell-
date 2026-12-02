/**
 * "Continue where you left off": the few things this device has begun, each
 * one tap from where it was left, for the row at the top of Home and of My
 * Library (components/ContinueRow.tsx).
 *
 * Read only from what the site already keeps in this browser, through
 * lib/storage.ts: the chapter last opened (livewell-bible-last), a film begun
 * and not finished (livewell-progress-films-v1), a track's next session
 * (livewell-progress-tracks-v1), tonight's family devotion once a family has
 * begun them and not yet done tonight's (livewell-progress-family-v1), and an
 * eight-week plan or a self-check left part-way (lib/myProgress continueHere).
 * Nothing new is stored and nothing leaves the device. A first-time visitor
 * has none of these, and sees no row.
 */
import { readLastChapter } from "./bible-desk";
import { filmPageHref, readFilmProgress, unfinishedFilms } from "./filmLibrary";
import { doneThisWeek, readFamilyProgress, tableHref, tonightOn, tonightTitle } from "./familyTable";
import { continueHere } from "./myProgress";
import { trackToContinue } from "./tracks";

export interface ContinueRowItem {
  /** What it is, in a word or two: "Bible", "Film", "Session 2 of 12". */
  kind: string;
  /** Its own name: "John 3", the film's or the track's title. */
  title: string;
  href: string;
}

/** The most the row shows; My Library lists the rest. */
export const CONTINUE_MAX = 4;

const capital = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/**
 * The row, in a fixed order: the chapter, the film, the track, tonight's
 * devotion (only with `devotion`, since Home already names tonight's in its
 * own line), then a plan or a self-check. `today` is the reader's own date
 * (lib/familyYear localISODate).
 */
export function continueItems({ devotion, today }: { devotion: boolean; today: string }): ContinueRowItem[] {
  if (typeof window === "undefined") return [];
  const items: ContinueRowItem[] = [];

  const chapter = readLastChapter();
  if (chapter) items.push({ kind: "Bible", title: chapter.label, href: `/study/bible/${chapter.slug}/${chapter.chapter}` });

  const film = unfinishedFilms(readFilmProgress())[0];
  if (film) items.push({ kind: "Film", title: film.film.title, href: filmPageHref(film.film) });

  const track = trackToContinue();
  if (track) items.push({ kind: `Session ${track.n} of ${track.total}`, title: track.title, href: track.href });

  if (devotion) {
    const family = readFamilyProgress();
    const tonight = family.start ? tonightOn(today) : null;
    const title = tonight && tonightTitle(tonight);
    if (tonight && title && !doneThisWeek(family, tonight.id, today)) items.push({ kind: "Tonight at the table", title, href: tableHref(tonight.id) });
  }

  // A plan or a self-check left part-way; a track is already above.
  const other = continueHere();
  if (other && !/^\/tracks\//.test(other.href)) items.push({ kind: "In progress", title: capital(other.label), href: other.href });

  return items.slice(0, CONTINUE_MAX);
}
