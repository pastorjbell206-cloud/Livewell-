/**
 * The phone menu covers the page: Tab goes round the bar and the sheet, both
 * in view, and never onto the page hidden behind it; Escape closes it and puts
 * the keyboard back on the menu button.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

import { offlineFetch, renderWithProviders } from "@/test/harness";
import MinimalNav from "./MinimalNav";

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("the menu sheet", () => {
  it("keeps Tab inside the bar and the sheet while it is open", () => {
    vi.stubGlobal("fetch", offlineFetch());
    renderWithProviders(
      <>
        <MinimalNav />
        <a href="/about">A link on the page behind the sheet</a>
      </>,
    );
    // jsdom lays nothing out; every element counts as on the screen.
    vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
    const menu = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(menu);
    const sheet = screen.getByRole("dialog", { name: "Menu" });
    const nav = sheet.parentElement!;
    const stops = Array.from(nav.querySelectorAll<HTMLElement>("a[href],button:not([disabled])"));
    const last = stops[stops.length - 1];
    last.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(stops[0]);
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);
    // From the page behind, Tab comes back into the menu.
    screen.getByRole("link", { name: "A link on the page behind the sheet" }).focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(nav.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Menu" })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Open menu" }));
  });
});
