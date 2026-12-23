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
import nextData from "@/data/essay-next.json";
import { track } from "@/lib/telemetry";
import { START_WITH, liveShelfEssays, nearestSection, overrideMeta, shelfEntry, type ShelfEssay } from "@/lib/shelf";

interface PostLike {
  slug?: string | null;
  pillar?: string | null;
}

interface WayOn {
  topic: string;
  next?: string;
  deeper: { href: string; title: string };
  book?: { href: string; title: string };
}

const NEXT = nextData as unknown as {
  topics: Record<string, { title: string; line: string }>;
  sections: Record<string, WayOn>;
  essays: Record<string, WayOn>;
};

/**
 * Where this essay sends a reader (data/essay-next.json, chosen by hand for
 * each essay). An essay James has just published is not in it yet and takes
 * its nearest shelf section's.
 */
export function wayOn(post: PostLike): WayOn | null {
  const slug = (post.slug ?? "").trim();
  const own = NEXT.essays[slug];
  if (own) return own;
  const section = shelfEntry(slug)?.section ?? nearestSection(slug, pillarToTrack(post.pillar))?.slug;
  return (section && NEXT.sections[section]) || null;
}

/** The Substack box's words for this essay, and the name its signups are counted under. */
export function essayInvitation(post: PostLike): { title?: string; description?: string; source: string } {
  const topic = wayOn(post)?.topic;
  const words = topic ? NEXT.topics[topic] : undefined;
  return words ? { title: words.title, description: words.line, source: `essay-${topic}` } : { source: "essay" };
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
  const chosen = NEXT.essays[current]?.next;
  const ordered = [
    ...live.filter((e) => e.slug === chosen),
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
  const items = pickRelated(post);
  if (items.length === 0) return null;

  return (
    <section
      style={{
        background: "var(--bone)",
        padding: "var(--s-6) var(--s-4)",
        borderTop: "1px solid var(--border)",
      }}
    >
      <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
        <div
          style={{
            fontFamily: "var(--U)",
            fontSize: "11px",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "var(--mustard-text)",
            marginBottom: "20px",
          }}
        >
          Keep reading · Another essay
        </div>
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {items.map((item, i) => (
            <li
              key={item.slug}
              style={{ borderTop: i === 0 ? "none" : "1px solid var(--border)" }}
            >
              <Link
                href={`/writing/${item.slug}`}
                style={{
                  display: "block",
                  padding: "18px 0",
                  textDecoration: "none",
                  color: "var(--ink)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "var(--mustard-text)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "var(--ink)";
                }}
              >
                <span
                  style={{
                    display: "block",
                    fontFamily: "var(--F)",
                    fontSize: "22px",
                    fontWeight: 500,
                    lineHeight: 1.25,
                    letterSpacing: "-0.01em",
                    color: "inherit",
                  }}
                >
                  {item.title}
                </span>
                {item.blurb && (
                  <span
                    style={{
                      display: "block",
                      marginTop: "6px",
                      fontFamily: "var(--B)",
                      fontSize: "15px",
                      lineHeight: 1.5,
                      color: "var(--ink-muted)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.blurb}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * GoDeeper: under the next essay, one page of the site on the same question
 * and, only where the essay is about a book's own subject, that book. Two
 * plain lines, no cards: the next essay is still the one thing asked.
 */
export function GoDeeper({ post }: { post: PostLike }) {
  const way = wayOn(post);
  if (!way) return null;
  const rows = [
    { kind: "deeper", label: way.topic === "care" ? "If this is yours to carry" : "Go deeper", ...way.deeper },
    ...(way.book ? [{ kind: "book", label: "The book on this", ...way.book }] : []),
  ];
  return (
    <section aria-label="Go deeper" style={{ background: "var(--bone)", padding: "0 var(--s-4) var(--s-5)" }}>
      <dl className="go-deeper">
        {rows.map((r) => (
          <div key={r.kind}>
            <dt>{r.label}</dt>
            <dd>
              <Link href={r.href} onClick={() => track("essay_next_click", { kind: r.kind, to: r.href })}>
                {r.title}
              </Link>
            </dd>
          </div>
        ))}
      </dl>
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
          onClick={() => track("essay_next_click", { kind: "next", to: next.slug })}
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
