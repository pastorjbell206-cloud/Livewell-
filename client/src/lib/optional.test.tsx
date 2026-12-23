import { Suspense } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { loadOptional, optional } from "./optional";

describe("an optional part of a page", () => {
  it("asks once more when the file does not arrive", async () => {
    const load = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValue({ default: "here" });
    expect((await loadOptional(load, "nothing", 0)).default).toBe("here");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("leaves the page standing when it never arrives", async () => {
    const load = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const Picture = optional<object>(load);
    render(
      <>
        <h1>The page</h1>
        <Suspense fallback={<p>waiting</p>}>
          <Picture />
        </Suspense>
      </>,
    );
    await waitFor(() => expect(screen.queryByText("waiting")).toBeNull(), { timeout: 4000 });
    expect(screen.getByRole("heading", { name: "The page" })).toBeTruthy();
    expect(load).toHaveBeenCalledTimes(2);
  });
});
