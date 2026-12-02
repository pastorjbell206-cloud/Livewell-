/**
 * The Prayer Generator (/tools/prayer-generator) opens on the choices: the
 * prayer types come first, the prayer of the day under them, and the page
 * ends on where to go next, before a prayer is chosen and after.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { screen, fireEvent } from "@testing-library/react";

import { renderWithProviders } from "@/test/harness";
import { nextPagesFor } from "@/lib/toolNext";
import PrayerGenerator from "./PrayerGenerator";

const after = (a: Node, b: Node) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
const nextHrefs = () => Array.from(document.querySelectorAll(".ts-r--next a[href]"), (a) => a.getAttribute("href"));

beforeEach(() => window.localStorage.clear());

describe("the Prayer Generator", () => {
  it("opens on the prayer types, with the prayer of the day under them, and ends on a next step before a prayer is chosen", () => {
    renderWithProviders(<PrayerGenerator />);
    const types = screen.getAllByRole("button", { pressed: false });
    const morning = screen.getByRole("button", { name: "Morning Prayer" });
    expect(types[0]).toBe(morning);
    const day = screen.getByRole("heading", { level: 2, name: "Prayer of the Day" });
    expect(after(screen.getByRole("button", { name: "Prayer for the Church" }), day)).toBe(true);
    const next = screen.getByRole("heading", { level: 2, name: "Where to go next" });
    expect(after(day, next)).toBe(true);
    expect(nextHrefs()).toEqual(nextPagesFor("prayer-generator", null).map((s) => s.href));
    expect(nextHrefs().length).toBeGreaterThan(0);
    // Nothing comes after the next step inside the page's main.
    const main = document.querySelector("main") ?? document.body;
    const controls = Array.from(main.querySelectorAll("a[href], button"));
    expect(controls[controls.length - 1].closest(".ts-r--next")).toBeTruthy();
  });

  it("shows the chosen prayer under the types, and the next step follows the kind chosen", () => {
    renderWithProviders(<PrayerGenerator />);
    fireEvent.click(screen.getByRole("button", { name: "Prayer in Suffering" }));
    expect(screen.getByRole("button", { name: "Prayer in Suffering" })).toHaveAttribute("aria-pressed", "true");
    const copy = screen.getByRole("button", { name: /Copy Prayer/ });
    expect(after(copy, screen.getByRole("heading", { level: 2, name: "Prayer of the Day" }))).toBe(true);
    expect(nextHrefs()).toEqual(nextPagesFor("prayer-generator", "Prayer in Suffering").map((s) => s.href));
  });
});
