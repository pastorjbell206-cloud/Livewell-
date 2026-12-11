import { describe, it, expect } from "vitest";
import { applyDates } from "../../../scripts/lib/content-dates.mjs";

describe("lastmod", () => {
  it("keeps a date when the source is unchanged, and moves only the edited wisdom page", () => {
    const paths = ["/wisdom/anger", "/wisdom/money", "/about"];
    const first = applyDates(paths, {});
    for (const row of Object.values(first.ledger)) row.lastmod = "2020-01-01";
    const again = applyDates(paths, first.ledger);
    expect([...again.dates.values()]).toEqual(["2020-01-01", "2020-01-01", "2020-01-01"]);
    const edited = applyDates(paths, first.ledger, new Map([["/wisdom/anger", "{\"id\":\"anger\",\"changed\":true}"]]));
    expect(edited.dates.get("/wisdom/anger")).toBe(new Date().toISOString().slice(0, 10));
    expect(edited.dates.get("/wisdom/money")).toBe("2020-01-01");
    expect(edited.dates.get("/about")).toBe("2020-01-01");
  });
});
