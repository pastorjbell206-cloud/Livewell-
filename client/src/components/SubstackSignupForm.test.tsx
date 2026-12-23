/**
 * The shared Substack form: one field, a real POST, no call to our own list.
 * Submit is stubbed so no address is sent anywhere.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { track as vercelTrack } from "@vercel/analytics";

import { renderWithProviders } from "@/test/harness";
import { firstTouch } from "@/lib/firstTouch";
import { SubstackSignupForm, SUBSTACK_SIGNUP_ACTION } from "./SubstackSignupForm";

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));

const mockedTrack = vi.mocked(vercelTrack);

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

function renderForm(source = "home") {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  renderWithProviders(<SubstackSignupForm source={source} />);
  return fetch;
}

describe("SubstackSignupForm", () => {
  it("posts the email to Substack's own free endpoint and nowhere else", () => {
    const fetch = renderForm("home");
    const form = document.querySelector("form.ss-form") as HTMLFormElement;
    expect(form).not.toBeNull();
    expect(form.method).toBe("post");
    expect(form.action).toBe(SUBSTACK_SIGNUP_ACTION);
    expect(form.action).toBe("https://jamesbell333289.substack.com/api/v1/free?nojs=true");
    const email = form.querySelector('input[name="email"]') as HTMLInputElement;
    expect(email.type).toBe("email");
    expect(email.required).toBe(true);
    expect(email.name).toBe("email");
    expect(screen.getByRole("button", { name: "Subscribe" })).toHaveAttribute("type", "submit");
    expect(form.querySelector('input[name="source"]')).toHaveProperty("value", "embed");

    email.value = "reader@example.com";
    form.addEventListener("submit", (e) => e.preventDefault());
    fireEvent.submit(form);

    expect(mockedTrack).toHaveBeenCalledTimes(1);
    expect(mockedTrack).toHaveBeenCalledWith("newsletter_signup_started", { source: "home", from: "direct" });
    expect(mockedTrack.mock.calls.some((call) => call[0] === "newsletter_signup")).toBe(false);
    for (const call of mockedTrack.mock.calls) {
      const props = call[1] && typeof call[1] === "object" ? Object.values(call[1] as Record<string, unknown>) : [];
      for (const value of props) expect(String(value)).not.toContain("@");
    }
    const urls = fetch.mock.calls.map(([url]) => String(url));
    expect(urls.some((u) => u.includes("subscribers.subscribe"))).toBe(false);
    expect(urls.some((u) => u.includes("/api/trpc"))).toBe(false);
    const payload = JSON.stringify(mockedTrack.mock.calls);
    expect(payload).not.toContain("reader@example.com");
    expect((form.elements.namedItem("current_url") as HTMLInputElement).value).toBe(location.href);
    expect((form.elements.namedItem("first_url") as HTMLInputElement).value).toBe(firstTouch()?.url);
  });

  it("names the source the page passes, and keeps the email off the event", () => {
    renderForm("subscribe-page");
    const form = document.querySelector("form.ss-form") as HTMLFormElement;
    form.addEventListener("submit", (e) => e.preventDefault());
    (form.querySelector('input[name="email"]') as HTMLInputElement).value = "other@example.com";
    fireEvent.submit(form);
    expect(mockedTrack).toHaveBeenCalledWith("newsletter_signup_started", { source: "subscribe-page", from: "direct" });
    expect(JSON.stringify(mockedTrack.mock.calls)).not.toContain("other@example.com");
  });
});
