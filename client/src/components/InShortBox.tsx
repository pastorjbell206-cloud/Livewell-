/**
 * The "In short" answer box. One heading (the question) and one paragraph
 * that opens with the bold words "In short." The same block on every page.
 */
import { answerBoxFor } from "@/data/answerBoxes";

export function InShortFor({ path }: { path: string }) {
  const box = answerBoxFor(path);
  if (!box) return null;
  return (
    <aside className="in-short" aria-label="In short">
      <h2>{box.question}</h2>
      <p>
        <strong>In short.</strong> {box.text}
      </p>
    </aside>
  );
}
