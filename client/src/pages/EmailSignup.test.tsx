/**
 * /subscribe is one email field. No audience cards, no second confirmation
 * step, and the address is not posted to this site.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/harness";
import EmailSignup from "./EmailSignup";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("/subscribe", () => {
  it("posts to Substack first, with no audience choice and no About label", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    renderWithProviders(<EmailSignup />);

    expect(screen.getByRole("heading", { level: 1, name: "New essays by email" })).toBeTruthy();
    expect(screen.queryByRole("radiogroup")).toBeNull();
    expect(screen.queryByRole("link", { name: "About" })).toBeNull();
    expect(document.querySelector(".pg-head__eyebrow")).toBeNull();

    const form = document.querySelector("form.ss-form") as HTMLFormElement;
    const head = document.querySelector(".pg-head") as HTMLElement;
    expect(head.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(form.method).toBe("post");
    expect(form.getAttribute("action")).toBe("https://jamesbell333289.substack.com/api/v1/free?nojs=true");
    const email = form.querySelector('input[name="email"]') as HTMLInputElement;
    expect(email.type).toBe("email");
    expect(email.required).toBe(true);
    const submit = form.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(submit.textContent).toBe("Subscribe");
    expect(submit.disabled).toBe(false);

    const readFirst = screen.getByRole("link", { name: "Read on Substack first" });
    expect(readFirst.getAttribute("href")).toBe("https://substack.com/@jamesbell333289");
    expect(readFirst.getAttribute("target")).toBe("_blank");
    expect(form.compareDocumentPosition(readFirst) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("link", { name: "Read the essays" }).getAttribute("href")).toBe("/writing");

    form.addEventListener("submit", (e) => e.preventDefault());
    email.value = "reader@example.com";
    fireEvent.submit(form);
    const urls = fetch.mock.calls.map(([url]) => String(url));
    expect(urls.some((u) => u.includes("subscribers.subscribe"))).toBe(false);
  });
});