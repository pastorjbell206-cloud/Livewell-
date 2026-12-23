import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/harness";
import { REFUND_DAYS, REFUND_HREF, REFUND_POLICY } from "@/lib/refunds";
import Terms from "./Terms";

describe("the refund policy", () => {
  it("stands whole on the terms page, at the address every shop page links to", () => {
    renderWithProviders(<Terms />);
    const at = document.getElementById(REFUND_HREF.split("#")[1])!;
    expect(at.textContent).toBe("Purchases and Refunds");
    for (const line of REFUND_POLICY) expect(document.body.textContent).toContain(line);
    expect(REFUND_POLICY[0]).toContain(`${REFUND_DAYS} days`);
    expect(document.body.textContent).not.toMatch(/sales are (generally )?final/i);
  });
});
