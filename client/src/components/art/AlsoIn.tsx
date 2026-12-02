/**
 * AlsoIn: the next step at the foot of a page that sits inside a room. It
 * reads the site catalogue (lib/siteCatalog.ts): the pages beside this one in
 * its room, in the catalogue's order starting after this page, three at most,
 * and one link to the door's own page, where everything in the door is listed.
 * Nothing is typed here, so a page added to a room appears on its neighbours
 * the same day.
 *
 * A room's own page is offered the pages inside it; a room with nothing inside
 * is offered the rooms beside it. A page the catalogue does not hold draws
 * nothing.
 */
import IconTile from "./IconTile";
import SectionHead from "./SectionHead";
import { DOORS, type CatalogEntry, type Door } from "@/lib/siteCatalog";
import { ICONS } from "@/lib/siteIcons";

const base = (href: string) => href.split("#")[0].split("?")[0];

export interface Beside {
  door: Door;
  /** The name the list goes under: the room, or the door for a room's own page. */
  under: string;
  entries: CatalogEntry[];
}

/** The pages beside an address, read from the catalogue; undefined when the catalogue does not hold it. */
export function besideFor(path: string, max = 3): Beside | undefined {
  const p = base(path);
  const here = (e: CatalogEntry) => !e.external && !e.href.includes("#") && base(e.href) === p;
  // The others in a list, starting after this page and coming round to the ones before it.
  const after = (list: CatalogEntry[], at: number) =>
    [...list.slice(at + 1), ...list.slice(0, at)].filter((e) => !e.external && base(e.href) !== p).slice(0, max);
  for (const door of DOORS) {
    for (let r = 0; r < door.rooms.length; r++) {
      const room = door.rooms[r];
      const inside = room.inside ?? [];
      const at = inside.findIndex(here);
      if (at > -1) {
        const entries = after(inside, at);
        return entries.length ? { door, under: room.name, entries } : undefined;
      }
      if (here(room)) {
        const own = inside.filter((e) => !e.external && base(e.href) !== p).slice(0, max);
        if (own.length) return { door, under: room.name, entries: own };
        const rooms = after(door.rooms, r);
        return rooms.length ? { door, under: door.name, entries: rooms } : undefined;
      }
    }
  }
  return undefined;
}

export default function AlsoIn({ path, tone = "warm" }: { path: string; tone?: "warm" | "bone" }) {
  const beside = besideFor(path);
  if (!beside) return null;
  const { door, under, entries } = beside;
  const id = "lw-also-title";
  return (
    <section className={`home-sec${tone === "warm" ? " home-sec--warm" : ""} lw-also no-print`} aria-labelledby={id}>
      <div className="home-wrap">
        <SectionHead label={`Also in ${under}`} title="Where to go next" id={id} link={{ href: door.page.href, label: `Everything in ${door.name}` }} />
        <ul className="lw-tiles">
          {entries.map((e) => (
            <li key={e.id}>
              <IconTile href={e.href} icon={ICONS[e.icon]} name={e.name} line={e.line} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
