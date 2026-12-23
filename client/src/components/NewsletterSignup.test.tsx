/**
 * The shared signup posts to Substack and does not call the site's list.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { track as vercelTrack } from "@vercel/analytics";

import { NewsletterSignup } from "./NewsletterSignup";
import { SUBSTACK_SIGNUP_ACTION } from "./SubstackSignupForm";

const { mutate } = vi.hoisted(() => ({ mutate: vi.fn() }));

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    subscribers: { subscribe: { useMutation: () => ({ mutate, isPending: false }) } },
  },
}));

const mockedTrack = vi.mocked(vercelTrack);

afterEach(() => {
  vi.clearAllMocks();
});

function formOf(container: HTMLElement): HTMLFormElement {
  const form = container.querySelector("form.ss-form") as HTMLFormElement;
  expect(form).not.toBeNull();
  expect(form.method).toBe("post");
  expect(form.action).toBe(SUBSTACK_SIGNUP_ACTION);
  expect(form.querySelector("label")).not.toBeNull();
  return form;
}

describe("NewsletterSignup", () => {
  it("does not call subscribers.subscribe, and records the start once", () => {
    const { container } = render(<NewsletterSignup source="article" />);
    const form = formOf(container);
    expect(screen.getByText("Substack will email you a link to confirm.")).toBeTruthy();
    form.addEventListener("submit", (e) => e.preventDefault());
    (form.querySelector('input[name="email"]') as HTMLInputElement).value = "reader@example.com";
    fireEvent.submit(form);
    expect(mutate).not.toHaveBeenCalled();
    expect(mockedTrack).toHaveBeenCalledTimes(1);
    expect(mockedTrack).toHaveBeenCalledWith("newsletter_signup_started", { source: "article", from: "direct" });
    expect(mockedTrack.mock.calls.some((call) => call[0] === "newsletter_signup")).toBe(false);
    expect(JSON.stringify(mockedTrack.mock.calls)).not.toContain("@");
  });

  it("keeps the existing source strings", () => {
    for (const source of ["footer", "article", "writing-index", "start-here-quiz", "skeptic-track", "roadmap", "group-guide"]) {
      const { container, unmount } = render(<NewsletterSignup variant={source === "footer" ? "footer" : "inline"} source={source} />);
      const form = formOf(container);
      form.addEventListener("submit", (e) => e.preventDefault());
      fireEvent.submit(form);
      expect(mockedTrack).toHaveBeenCalledWith("newsletter_signup_started", { source, from: "direct" });
      unmount();
      mockedTrack.mockClear();
    }
  });

  it("uses the dark field on the footer, with a label, on colors that clear 4.5:1", () => {
    const { container } = render(<NewsletterSignup variant="footer" source="footer" title="Essays by email (Substack)" />);
    formOf(container);
    expect(container.querySelector("form.ss-form--dark")).not.toBeNull();
    expect(container.querySelector(".ss-note--dark")?.textContent).toBe("Substack will email you a link to confirm.");
    expect(screen.getByLabelText("Email address")).toBeTruthy();

    const css = readFileSync(path.resolve("client/src/index.css"), "utf8");
    const token = (name: string) => {
      const m = css.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`));
      if (!m) throw new Error(`missing ${name}`);
      return m[1];
    };
    for (const [fg, bg] of [
      [token("--charcoal-fg"), token("--charcoal")],
      [token("--stage-ink"), token("--stage-2")],
      [token("--bone"), token("--ink")],
    ] as const) {
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

function contrast(fg: string, bg: string): number {
  const lum = (hex: string) => {
    const h = hex.replace("#", "");
    const channel = (i: number) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  };
  const a = lum(fg);
  const b = lum(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}
