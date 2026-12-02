/**
 * /tools/prayer-generator: the kinds of prayer come before the prayer of the
 * day, and the page ends on a next step whether or not a kind is chosen.
 */
import { describe, it, expect } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/harness";
import { nextPagesFor } from "@/lib/toolNext";
import PrayerGenerator from "./PrayerGenerator";

const after = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("the Prayer Generator", () => {
  it("opens on the choices, then the prayer of the day, then the tool's own next step", () => {
    renderWithProviders(<PrayerGenerator />);
    const kinds = screen.getByRole("group", { name: "Kinds of prayer" });
    const day = screen.getByRole("heading", { name: "Prayer of the Day" });
    expect(after(kinds, day)).toBe(true);
    const next = screen.getByRole("heading", { name: "Where to go next" });
    expect(after(day, next)).toBe(true);
    const steps = nextPagesFor("prayer-generator", null);
    expect(steps.length).toBeGreaterThan(0);
    const hrefs = Array.from(document.querySelectorAll(".ts-next a"), (a) => a.getAttribute("href"));
    expect(hrefs).toEqual(steps.map((s) => s.href));
  });

  it("shows the chosen prayer straight under the choices and sends the reader on by that choice", () => {
    renderWithProviders(<PrayerGenerator />);
    fireEvent.click(screen.getByRole("button", { name: "Prayer in Suffering" }));
    expect(screen.getByRole("button", { name: "Prayer in Suffering" }).getAttribute("aria-pressed")).toBe("true");
    const another = screen.getByRole("button", { name: /Another Prayer/ });
    expect(after(another, screen.getByRole("heading", { name: "Prayer of the Day" }))).toBe(true);
    const hrefs = Array.from(document.querySelectorAll(".ts-next a"), (a) => a.getAttribute("href"));
    expect(hrefs).toEqual(nextPagesFor("prayer-generator", "Prayer in Suffering").map((s) => s.href));
    expect(hrefs).toContain("/help");
  });
});
