import { describe, expect, it } from "vitest";
import { correctGalatiansQuote, GALATIANS_2_2_SLUG } from "../shared/galatiansQuote";

describe("Galatians 2:2 wording", () => {
  const before = 'Paul’s submission of his gospel to the Jerusalem apostles in Galatians 2, “in case I was running or had run in vain”). The pastoral epistles';
  const after = 'Paul’s submission of his gospel to the Jerusalem apostles in Galatians 2, “in order to make sure I was not running or had not run in vain”). The pastoral epistles';

  it("replaces the paraphrase with the ESV line and leaves the sentence around it", () => {
    expect(correctGalatiansQuote(GALATIANS_2_2_SLUG, before)).toBe(after);
  });

  it("leaves every other essay alone", () => {
    expect(correctGalatiansQuote("what-post-christian-means", before)).toBe(before);
    expect(correctGalatiansQuote(GALATIANS_2_2_SLUG, null)).toBeNull();
  });
});
