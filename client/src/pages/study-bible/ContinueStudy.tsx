/**
 * A quiet next step under a Bible chapter: a related essay when the passage
 * index has one, the study guides, and Subscribe. It sits below the chapter's
 * existing notes and "Go deeper" list, and never above them.
 */
import { Link } from "wouter";

import { fetchChapterIndex } from "@/lib/passageIndex";
import { isPublicEssayHref } from "@/lib/shelf";
import { quietLink, useLoad } from "@/pages/study-bible/shared";

export default function ContinueStudy({ slug, chapter }: { slug: string; chapter: number }) {
  const { data: rows } = useLoad(`continue-${slug}/${chapter}`, () => fetchChapterIndex(slug, chapter).catch(() => []));
  const essay = (rows ?? []).find((r) => r.k === "essay" && isPublicEssayHref(r.h));
  const guide = (rows ?? []).find((r) => r.k === "guide");

  return (
    <aside
      aria-labelledby="continue-study-heading"
      style={{
        marginTop: "var(--s-5)",
        maxWidth: "68ch",
        padding: "var(--s-4) 0 0",
        borderTop: "1px solid var(--border)",
      }}
    >
      <h2
        id="continue-study-heading"
        style={{
          fontFamily: "var(--F)",
          fontSize: "1.25rem",
          fontWeight: 400,
          color: "var(--ink)",
          margin: "0 0 8px",
        }}
      >
        Continue Your Study
      </h2>
      <p style={{ margin: "0 0 10px", fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.6, color: "var(--ink-muted)" }}>
        Keep going from this chapter.
      </p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "6px" }}>
        {essay && (
          <li>
            <Link href={essay.h} style={{ ...quietLink, fontFamily: "var(--U)", fontSize: "14px" }}>
              {essay.t}
            </Link>
          </li>
        )}
        <li>
          <Link href={guide?.h ?? "/studyguides"} style={{ ...quietLink, fontFamily: "var(--U)", fontSize: "14px" }}>
            {guide ? guide.t : "Study guides"}
          </Link>
        </li>
        <li>
          <Link href="/subscribe" style={{ ...quietLink, fontFamily: "var(--U)", fontSize: "14px" }}>
            Subscribe
          </Link>
        </li>
      </ul>
    </aside>
  );
}
