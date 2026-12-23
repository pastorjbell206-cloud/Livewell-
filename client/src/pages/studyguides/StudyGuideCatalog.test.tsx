import { describe, expect, it } from "vitest";
import { waitFor } from "@testing-library/react";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderWithProviders } from "@/test/harness";
import StudyGuideCatalog from "@/pages/studyguides/StudyGuideCatalog";
import BookReviews from "@/pages/BookReviews";
import { REFUND_HREF, REFUND_LINE } from "@/lib/refunds";
import { STOREFRONT_ITEMS } from "@/lib/storefrontCatalog";
import guides from "../../../public/studyguides/index.json";
import { STOREFRONT_CHECKOUT_STAGED_MESSAGE } from "@shared/storefrontCheckout";

// The Pastors Connection Network stays off the site, the store included (James, 2026-12-23).
const BANNED = [/PCN/, /Pastors Connection/i, /Fenton/i, /Redemption Church/i, /Gather Church/i, /former atheist/i, /Grandville/i];

describe("the study guide catalog", () => {
  it("shows twelve of 111 at a time, three starters and three libraries, and finds the rest", () => {
    renderWithProviders(<StudyGuideCatalog />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Study guides and pastor resources");
    const catalog = screen.getByRole("region", { name: "Downloadable resources" });
    expect(catalog.querySelector("[data-bundle-count]")?.getAttribute("data-bundle-count")).toBe("3");
    expect(catalog.querySelector("[data-storefront-count]")?.getAttribute("data-storefront-count")).toBe("111");
    expect(catalog.querySelectorAll("article")).toHaveLength(3 + 3 + 12);
    expect(catalog.querySelectorAll("img.sf-cover")).toHaveLength(18);
    fireEvent.click(within(catalog).getByRole("button", { name: "Show 12 more" }));
    expect(catalog.querySelectorAll("article")).toHaveLength(3 + 3 + 24);
    // Every title is reachable: twelve more until none are left.
    for (let more = within(catalog).queryByRole("button", { name: /^Show \d+ more$/ }); more; more = within(catalog).queryByRole("button", { name: /^Show \d+ more$/ })) fireEvent.click(more);
    expect(catalog.querySelectorAll("article")).toHaveLength(3 + 3 + 111);
    expect(document.body.textContent).toContain("LiveWell Publishing");
    expect(document.body.textContent).toContain("James Bell");
    for (const banned of BANNED) expect(catalog.textContent ?? "").not.toMatch(banned);
    // A search starts again from the top.
    fireEvent.change(within(catalog).getByLabelText("Search resources"), { target: { value: "anger" } });
    expect(catalog.querySelectorAll("article").length).toBeLessThan(18);
  });

  it("opens a title with what it is, its own page, and each price on the button that buys it", async () => {
    renderWithProviders(<StudyGuideCatalog />);
    const catalog = screen.getByRole("region", { name: "Downloadable resources" });
    fireEvent.click(within(catalog).getAllByRole("button", { name: /^Anxiety/ })[0]);
    const item = screen.getByRole("dialog");
    expect(within(item).getByRole("heading", { name: "Anxiety" })).toBeTruthy();
    expect(within(item).getByRole("link", { name: "See what is in this guide" }).getAttribute("href")).toBe("/studyguides/anxiety");
    expect(within(item).getByRole("button", { name: /^Buy for your church, \$\d+$/ })).toBeTruthy();
    expect(item.textContent).toContain(REFUND_LINE);
    expect(within(item).getByRole("link", { name: "How it works" }).getAttribute("href")).toBe(REFUND_HREF);
    fireEvent.click(within(item).getByRole("button", { name: /^Buy the PDF, \$\d+$/ }));
    // With no checkout behind it (this test has no server), nothing is charged and the notice says so.
    await waitFor(() => {
      expect(screen.getByRole("dialog").textContent).toContain(STOREFRONT_CHECKOUT_STAGED_MESSAGE);
    });
  });

  it("links each guide's own page only where the site has one", () => {
    const pages = new Set((guides.guides as { slug: string }[]).map((g) => g.slug));
    for (const item of STOREFRONT_ITEMS.filter((i) => i.category === "LiveWell 5-Session Study Guide")) expect(pages.has(item.slug), item.slug).toBe(true);
  });
});

describe("the review shelf", () => {
  it("keeps the Wolfe review linked, tagged, and disclosed", () => {
    renderWithProviders(<BookReviews />);
    const shelf = screen.getByRole("region", { name: "The reviewed books" });
    expect(shelf.textContent).toContain("The Case for Christian Nationalism");
    expect(shelf.textContent).toContain("Stephen Wolfe");
    const amazon = within(shelf).getByRole("link", { name: /Find it on Amazon/ });
    expect(amazon.getAttribute("href")).toContain("tag=livewell0b41-20");
    expect(amazon.getAttribute("href")).toContain("k=9781957905334");
    expect(shelf.textContent).toContain("As an Amazon Associate, LiveWell Publishing earns from qualifying purchases.");
    for (const banned of BANNED) expect(shelf.textContent ?? "").not.toMatch(banned);
  });
});
