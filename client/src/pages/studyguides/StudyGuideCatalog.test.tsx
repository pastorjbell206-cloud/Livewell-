import { describe, expect, it } from "vitest";
import { waitFor } from "@testing-library/react";
import { fireEvent, screen, within } from "@testing-library/react";
import { renderWithProviders } from "@/test/harness";
import StudyGuideCatalog from "@/pages/studyguides/StudyGuideCatalog";
import BookReviews from "@/pages/BookReviews";
import { STOREFRONT_CHECKOUT_STAGED_MESSAGE } from "@shared/storefrontCheckout";

const BANNED = [/Fenton/i, /Redemption Church/i, /Gather Church/i, /former atheist/i, /Grandville/i];

describe("the study guide catalog", () => {
  it("lists 111 resources and 3 bundles, and stages checkout", async () => {
    renderWithProviders(<StudyGuideCatalog />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Study guides and pastor resources");
    const catalog = screen.getByRole("region", { name: "Downloadable resources" });
    expect(catalog.querySelectorAll("article")).toHaveLength(114);
    expect(catalog.querySelector("[data-bundle-count]")?.getAttribute("data-bundle-count")).toBe("3");
    expect(catalog.querySelector("[data-storefront-count]")?.getAttribute("data-storefront-count")).toBe("111");
    expect(catalog.textContent).toContain("Individual PDF");
    expect(catalog.textContent).toContain("Church or team license");
    expect(document.body.textContent).toContain("LiveWell Publishing");
    expect(document.body.textContent).toContain("James Bell");
    for (const banned of BANNED) expect(catalog.textContent ?? "").not.toMatch(banned);

    fireEvent.click(within(catalog).getAllByRole("button", { name: "Individual PDF" })[0]);
    await waitFor(() => {
      expect(screen.getByRole("dialog").textContent).toContain(STOREFRONT_CHECKOUT_STAGED_MESSAGE);
    });
    expect(catalog.querySelectorAll("img.sf-cover")).toHaveLength(114);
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
