/**
 * Light or dark: the device's setting by default, the reader's choice kept on
 * this device, the class on <html> that the tokens read, and index.html's
 * head script reading the same key so nothing flashes before React runs.
 */
import { describe, it, expect, afterEach, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";

import ThemeSwitch from "./ThemeSwitch";
import { ThemeProvider, THEME_KEY, resolveTheme } from "@/contexts/ThemeContext";

type Listener = () => void;
function stubDevice(dark: boolean) {
  const listeners: Listener[] = [];
  const mq = {
    get matches() {
      return dark;
    },
    media: "(prefers-color-scheme: dark)",
    addEventListener: (_: string, l: Listener) => listeners.push(l),
    removeEventListener: () => {},
  };
  vi.stubGlobal("matchMedia", vi.fn(() => mq));
  return {
    flip(next: boolean) {
      dark = next;
      listeners.forEach((l) => l());
    },
  };
}

const html = () => document.documentElement;
const pressed = (name: string) => screen.getByRole("button", { name }).getAttribute("aria-pressed");

afterEach(() => {
  localStorage.clear();
  html().classList.remove("dark");
  html().style.colorScheme = "";
  vi.unstubAllGlobals();
});

describe("the light-or-dark switch", () => {
  it("follows the device by default, and changes with it", () => {
    const device = stubDevice(true);
    render(<ThemeProvider><ThemeSwitch /></ThemeProvider>);
    expect(pressed("System")).toBe("true");
    expect(html().classList.contains("dark")).toBe(true);
    act(() => device.flip(false));
    expect(html().classList.contains("dark")).toBe(false);
  });

  it("keeps the reader's choice on this device and overrides the device", () => {
    stubDevice(true);
    render(<ThemeProvider><ThemeSwitch /></ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Light" }));
    expect(html().classList.contains("dark")).toBe(false);
    expect(pressed("Light")).toBe("true");
    expect(pressed("System")).toBe("false");
    expect(JSON.parse(localStorage.getItem(THEME_KEY)!)).toBe("light");
    fireEvent.click(screen.getByRole("button", { name: "Dark" }));
    expect(html().classList.contains("dark")).toBe(true);
    expect(html().style.colorScheme).toBe("dark");
  });

  it("reads a kept choice when the page loads, and ignores a value it does not know", () => {
    stubDevice(false);
    localStorage.setItem(THEME_KEY, JSON.stringify("dark"));
    const { unmount } = render(<ThemeProvider><ThemeSwitch /></ThemeProvider>);
    expect(pressed("Dark")).toBe("true");
    expect(html().classList.contains("dark")).toBe(true);
    unmount();
    localStorage.setItem(THEME_KEY, "{not json");
    render(<ThemeProvider><ThemeSwitch /></ThemeProvider>);
    expect(pressed("System")).toBe("true");
  });

  it("is a named group of three buttons", () => {
    stubDevice(false);
    render(<ThemeProvider><ThemeSwitch /></ThemeProvider>);
    expect(screen.getByRole("group", { name: "Appearance" })).toBeTruthy();
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["System", "Light", "Dark"]);
  });

  it("resolves a choice against the device", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("index.html sets the class before the first paint from the same key, and leaves the admin light", () => {
    const page = fs.readFileSync(path.resolve(__dirname, "../../index.html"), "utf8");
    const head = page.slice(0, page.indexOf("</head>"));
    expect(head).toContain(`localStorage.getItem("${THEME_KEY}")`);
    expect(head).toContain("prefers-color-scheme: dark");
    expect(head).toContain('location.pathname.indexOf("/admin") === 0');
    // Before the stylesheet and the body, so the first paint is already right.
    expect(head.indexOf(THEME_KEY)).toBeLessThan(head.indexOf("<link rel=\"preload\""));
  });
});
