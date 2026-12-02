/**
 * For the tests of the long Bible lists: open every row that is shut
 * (shared.tsx, Fold) and every "Show all", so a test can count everything the page holds.
 */
import { fireEvent } from "@testing-library/react";

export function openEveryRow() {
  for (let i = 0; i < 500; i++) {
    const shut = document.querySelector<HTMLButtonElement>('.bx-fold__h button[aria-expanded="false"]');
    if (!shut) break;
    fireEvent.click(shut);
  }
  // Key words: a group shows its first few words until "Show all" is pressed.
  for (const more of Array.from(document.querySelectorAll<HTMLButtonElement>(".bx-more button"))) fireEvent.click(more);
}
