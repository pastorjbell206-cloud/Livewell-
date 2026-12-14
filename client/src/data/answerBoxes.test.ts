import { describe, expect, it } from "vitest";
import { ANSWER_BOXES } from "./answerBoxes";

describe("In short answer boxes", () => {
  const boxes = Object.entries(ANSWER_BOXES);

  it("ships one box for each of the thirty pages", () => {
    expect(boxes).toHaveLength(30);
    expect(new Set(boxes.map(([path]) => path)).size).toBe(30);
  });

  it("keeps the box copy inside the house rules", () => {
    for (const [path, box] of boxes) {
      const copy = `${box.question} ${box.text} ${box.description}`;
      expect(copy, path).not.toMatch(/\u2014|\u2015/);
      expect(copy, path).not.toMatch(/!/);
      expect(box.description.length, path).toBeLessThanOrEqual(150);
      expect(box.question.length, path).toBeGreaterThan(0);
      expect(box.text.length, path).toBeGreaterThan(0);
    }
  });
});
