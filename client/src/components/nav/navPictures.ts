/**
 * The picture beside each room in the menu's panels (James, 2026-11-27: "I
 * want you to have those pictures drop down for all of those"): a plate of
 * the art kit (components/art/plates.tsx) for every room in the menu
 * (nav/menu.ts). A room not listed shows its door's plate.
 */
import type { PlateName } from "../art/Plate";
import { DISCIPLINES } from "@/pages/preview/disciplines";
import { MENU_FEATURE, type MenuId } from "./menu";
import type { CatalogEntry, Door } from "@/lib/siteCatalog";

export const ROOM_PICTURE: Record<string, PlateName> = {
  "bible.films": "lantern",
  "bible.read": "book",
  "bible.how-to-study": "lens",
  "bible.search": "compass",
  "bible.background": "jars",
  "bible.plans": "sundial",
  "history.course": "quill",
  "history.timeline": "sundial",
  "history.people": "tree",
  "history.creeds": "letter",
  "history.traditions": "arch",
  "history.reading": "books",
  "questions.answers": "lantern",
  "questions.skeptics": "lens",
  "questions.case": "compass",
  "questions.believe": "lectern",
  "questions.differ": "arch",
  "questions.life": "house",
  "family.tonight": "table",
  "family.devotions": "house",
  "family.catechism": "quill",
  "family.plans": "sundial",
  "tools.study": "lens",
  "tools.checks": "compass",
  "tools.practise": "lantern",
  "tools.plans": "sundial",
  "tools.groups": "table",
  "tools.downloads": "books",
  "about.books": "books",
  "about.speaking": "lectern",
  "about.connect": "letter",
  "about.contact": "quill",
  "about.subscribe": "jar",
  "about.support": "tree",
  "bible.word": "quill",
  "bible.cross-references": "compass",
  "bible.atlas": "arch",
  "bible.timeline": "sundial",
  "bible.explorer": "tree",
  "bible.tracks": "lectern",
  "tools.booklets": "letter",
  "academy.level-1": "lantern",
  "academy.level-2": "books",
  "academy.level-3": "book",
  "academy.level-4": "lectern",
  "academy.level-5": "letter",
  "academy.teens": "compass",
  "academy.home": "jar",
  "families.academy": "tree",
  "publishing.essays": "quill",
  "publishing.about": "letter",
};

/** The grounds a drawing stands on (styles/illustrated.css, .lw-ground--*). */
export const TONES = ["clay", "blue", "olive", "gold"] as const;
export type Tone = (typeof TONES)[number];

/** Drawings to fall back on when a menu has already used the one a room asks for. */
const SPARE: PlateName[] = ["book", "basilica", "lantern", "house", "jar", "compass", "quill", "letter", "jars", "arch", "lens", "sundial", "lectern", "tomb", "tree", "books", "table"];
const DISCIPLINE_PLATE = new Map<string, PlateName>(DISCIPLINES.map((d) => [`/explore/${d.id}`, d.plate]));

export interface PicturedRoom {
  room: CatalogEntry;
  plate: PlateName;
  tone: Tone;
}

/**
 * A door's rooms for its panel, each with a drawing no other room in that
 * panel has and the featured card does not use (James chose this look on
 * 2026-12-23; before it, one envelope stood for four rooms). The room the
 * featured card opens is not listed a second time.
 */
export function picturedRooms(door: Door): PicturedRoom[] {
  const feature = MENU_FEATURE[door.id as unknown as MenuId];
  const used = new Set<PlateName>([feature.plate]);
  return door.rooms
    .filter((room) => room.href !== feature.href)
    .map((room, i) => {
      const asked = DISCIPLINE_PLATE.get(room.href) ?? ROOM_PICTURE[room.id] ?? door.plate;
      const plate = used.has(asked) ? (SPARE.find((p) => !used.has(p)) ?? asked) : asked;
      used.add(plate);
      return { room, plate, tone: TONES[i % TONES.length] };
    });
}
