/**
 * RelatedEssays — a quiet "Keep reading" list of other essays, filed beside the
 * KeepReadingBook card so a reader leaves with both another essay and a book.
 *
 * The picks come only from the public essay shelf (lib/shelf.ts): essays from
 * the same section first, then the shelf's "Start with these", then the rest
 * of the shelf in order. Nothing retired is ever offered. The component
 * fetches nothing, so the card never depends on the network settling, and
 * every link resolves to an essay that is on the shelf.
 */
import { Link } from "wouter";
import { pillarToTrack } from "@/lib/taxonomy";
import { START_WITH, liveShelfEssays, nearestSection, overrideMeta, shelfEntry, type ShelfEssay } from "@/lib/shelf";

interface PostLike {
  slug?: string | null;
  pillar?: string | null;
}

interface RelatedItem {
  slug: string;
  title: string;
  /** The shelf's display line for the essay; may be empty. */
  blurb: string;
}

/** Up to four other shelf essays, current excluded: same section, then start-with, then the rest. */
export function pickRelated(post: PostLike): RelatedItem[] {
  const current = (post.slug ?? "").trim();
  const live = liveShelfEssays();
  const section =
    shelfEntry(current)?.section ?? nearestSection(current, pillarToTrack(post.pillar))?.slug ?? null;
  const ordered = [
    ...live.filter((e) => e.section === section),
    ...START_WITH.map((slug) => live.find((e) => e.slug === slug)).filter((e): e is ShelfEssay => !!e),
    ...live,
  ];
  const seen = new Set<string>([current]);
  const out: RelatedItem[] = [];
  for (const e of ordered) {
    if (out.length >= 4) break;
    if (seen.has(e.slug)) continue;
    seen.add(e.slug);
    const rewrite = overrideMeta(e.slug);
    out.push({ slug: e.slug, title: rewrite?.title || e.title, blurb: rewrite ? rewrite.excerpt : e.blurb ?? "" });
  }
  return out;
}

export function RelatedEssays({ post }: { post: PostLike }) {
  const items = pickRelated(post).slice(0, 3);
  if (items.length === 0) return null;

  return (
    <section className="keep-cards" aria-label="Keep reading" style={{ padding: "0 var(--gutter) var(--s-6)" }}>
      <h2>Keep reading</h2>
      <ul>
        {items.map((item) => (
          <li key={item.slug}>
            <Link href={`/writing/${item.slug}`}>
              <span className="keep-cards__k">Essay</span>
              <span className="keep-cards__t">{item.title}</span>
              {item.blurb && <span className="keep-cards__l">{item.blurb}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * NextEssay: the one essay offered at the end of an essay (the first of
 * pickRelated: same section first, then the shelf's "Start with these").
 * One link, so the ending asks a reader for one thing and then gets out of
 * the way.
 */
export function NextEssay({ post }: { post: PostLike }) {
  const next = pickRelated(post)[0];
  if (!next) return null;
  return (
    <section style={{ background: "var(--bone)", padding: "var(--s-5) var(--s-4)", borderTop: "1px solid var(--border)" }}>
      <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
        <div className="eyebrow" style={{ color: "var(--mustard-text)", marginBottom: "10px" }}>
          Read next
        </div>
        <Link
          href={`/writing/${next.slug}`}
          className="next-essay"
          style={{ display: "block", textDecoration: "none", color: "var(--ink)", backgroundImage: "none" }}
        >
          <span
            className="next-essay__title"
            style={{ display: "block", fontFamily: "var(--F)", fontSize: "clamp(26px, 3.4vw, 34px)", fontWeight: 400, lineHeight: 1.15, letterSpacing: "-0.01em" }}
          >
            {next.title}
          </span>
          {next.blurb && (
            <span style={{ display: "block", marginTop: "8px", fontFamily: "var(--B)", fontSize: "16px", lineHeight: 1.6, color: "var(--ink-muted)", maxWidth: "60ch" }}>
              {next.blurb}
            </span>
          )}
        </Link>
        <style>{".next-essay:hover .next-essay__title,.next-essay:focus-visible .next-essay__title{text-decoration:underline;text-decoration-color:var(--mustard);text-decoration-thickness:1px;text-underline-offset:0.16em}"}</style>
      </div>
    </section>
  );
}
