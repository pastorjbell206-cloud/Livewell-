/**
 * AlsoIn: the next step at the foot of a page inside a room is read from the
 * site catalogue, so it names the pages beside this one and never the page
 * itself, and a page the catalogue does not hold draws nothing.
 */
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/harness";
import { DOORS } from "@/lib/siteCatalog";
import AlsoIn, { besideFor } from "./AlsoIn";

const base = (href: string) => href.split("#")[0].split("?")[0];

describe("AlsoIn", () => {
  it("offers a page inside a room the pages after it in that room, three at most, under the room's name", () => {
    for (const door of DOORS) {
      for (const room of door.rooms) {
        const inside = (room.inside ?? []).filter((e) => !e.external && !e.href.includes("#"));
        for (const page of inside) {
          const beside = besideFor(page.href);
          // An address listed in more than one room is placed by the first; skip those here.
          if (!beside || beside.under !== room.name) continue;
          expect(beside.door.id).toBe(door.id);
          expect(beside.entries.length).toBeGreaterThan(0);
          expect(beside.entries.length).toBeLessThanOrEqual(3);
          for (const e of beside.entries) {
            expect(base(e.href)).not.toBe(base(page.href));
            expect((room.inside ?? []).some((i) => i.id === e.id)).toBe(true);
          }
        }
      }
    }
  });

  it("starts after the page and comes round to the ones before it", () => {
    const room = DOORS.find((d) => d.id === "bible")!.rooms.find((r) => r.id === "bible.read")!;
    const inside = (room.inside ?? []).filter((e) => !e.external);
    const last = inside[inside.length - 1];
    expect(besideFor(last.href)!.entries[0].id).toBe(inside[0].id);
    const first = inside[0];
    expect(besideFor(first.href)!.entries[0].id).toBe(inside[1].id);
  });

  it("offers a room with nothing inside the rooms beside it, and draws nothing for an address the catalogue does not hold", () => {
    const search = besideFor("/study/bible/search")!;
    expect(search.under).toBe("Bible");
    expect(search.entries.every((e) => DOORS.find((d) => d.id === "bible")!.rooms.some((r) => r.id === e.id))).toBe(true);
    expect(besideFor("/no/such/page")).toBeUndefined();
    const { container } = renderWithProviders(<AlsoIn path="/no/such/page" />);
    expect(container.querySelector("section")).toBeNull();
  });

  it("draws the pages as tiles under their catalogue names, with the way to everything in the door", () => {
    const { container, getByRole } = renderWithProviders(<AlsoIn path="/study/atlas" />);
    const beside = besideFor("/study/atlas")!;
    const tiles = Array.from(container.querySelectorAll("a.lw-tile"));
    expect(tiles.map((a) => a.getAttribute("href"))).toEqual(beside.entries.map((e) => e.href));
    expect(tiles.map((a) => a.querySelector(".lw-tile__name")?.textContent)).toEqual(beside.entries.map((e) => e.name));
    expect(getByRole("link", { name: /Everything in Bible/ }).getAttribute("href")).toBe("/study");
    expect(container.textContent).toContain("Also in Read the Study Bible");
  });
});
