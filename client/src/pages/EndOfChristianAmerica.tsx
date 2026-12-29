/**
 * The End of Christian America, LiveWell Press. Where it stands
 * with Amazon comes from data/amazon.json. The page has the book's contents and the
 * essays James has already published on its subject, in his words, so a reader
 * can weigh the argument before buying.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import Place from "@/components/art/Place";
import { SEOMeta, getBreadcrumbSchema } from "@/components/SEOMeta";
import { BookNextSteps } from "@/components/BookNextSteps";
import { PressBookCta } from "@/components/PressBookCta";
import { PRESS_AUTHOR, PRESS_BIO, PRESS_BOOKS, PRESS_PUBLISHER, pressBookSchema } from "@/lib/pressBooks";
import { liveShelfEssays, overrideMeta } from "@/lib/shelf";
import { SITE_URL } from "@/lib/site";

const BOOK = PRESS_BOOKS["the-end-of-christian-america"];

/** James's essays on the book's subject, in the order to read them. */
const READ_NOW = [
  "how-christian-america-was-built-and-why-it-is-ending",
  "what-actually-killed-american-christianity",
  "the-end-of-christian-america-the-political-failure-of-american-christianity",
  "the-collapse-of-christian-america-isnt-the-end-of-the-church",
  "the-bible-after-christian-america",
  "how-to-be-christian-when-america-is-not",
];

/** The contents, as the book prints them. */
const PARTS = [
  {
    part: "Part One",
    title: "What Is Happening",
    chapters: [
      "The American Church Is Confused",
      "The Numbers Are the Terrain",
      "Four Ways of Seeing the Decline",
      "Sixteen Hundred Years: How Christendom Was Built",
      "The American Arrangement and Why It Is Ending"
    ]
  },
  {
    part: "Part Two",
    title: "What Went Wrong",
    chapters: [
      "Every Strategy We Tried",
      "What Actually Killed American Christianity",
      "Buildings, Budgets, and Pulpits"
    ]
  },
  {
    part: "Part Three",
    title: "What Comes Next",
    chapters: [
      "The Bible After Christian America",
      "The Church Has Been Here Before",
      "How to Be Christian When America Is Not",
      "The Strongest Arguments Against This Book",
      "The Little Church: Passing On Faith After Christian America",
      "What Is Rising"
    ]
  }
];

const h2: React.CSSProperties = { fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "0 0 12px" };
const body: React.CSSProperties = { fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.75, color: "var(--ink)" };

export default function EndOfChristianAmerica() {
  const live = new Map(liveShelfEssays().map((e) => [e.slug, e]));
  const essays = READ_NOW.flatMap((slug) => {
    const e = live.get(slug);
    const own = overrideMeta(slug);
    return e ? [{ slug, title: own?.title || e.title, line: own?.excerpt || e.blurb || "" }] : [];
  });
  return (
    <Layout>
      <SEOMeta
        title="The End of Christian America: What Comes Next for the Church"
        description="How Christian America was built, why it is ending, and what faithfulness looks like when the culture no longer helps. A book by James C. Bell, from LiveWell Press."
        image={`${SITE_URL}${BOOK.ogImage}`}
        url={`${SITE_URL}/books/the-end-of-christian-america`}
        type="book"
        author="James C. Bell"
        structuredData={[
          pressBookSchema(BOOK),
          getBreadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "Books", url: `${SITE_URL}/books` },
            { name: "The End of Christian America", url: `${SITE_URL}/books/the-end-of-christian-america` },
          ]),
        ]}
      />

      <section style={{ background: "var(--charcoal)", color: "var(--charcoal-fg)", padding: "var(--s-6) var(--s-4)" }}>
        <div className="book-detail-hero" style={{ maxWidth: "var(--w-content)", margin: "0 auto", display: "grid", gap: "var(--s-5)", alignItems: "center" }}>
          <img
            src={BOOK.cover800}
            srcSet={`${BOOK.cover400} 400w, ${BOOK.cover800} 800w`}
            sizes="(max-width: 640px) 260px, 320px"
            alt={BOOK.alt}
            width={800}
            height={1280}
            fetchPriority="high"
            style={{ width: "100%", height: "auto", borderRadius: "var(--radius-sm)" }}
          />
          <div>
            <Place path="/books/the-end-of-christian-america" dark style={{ margin: 0 }} />
            <h1 style={{ fontFamily: "var(--F)", fontSize: "clamp(32px, 4.6vw, 52px)", fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.02em", margin: "16px 0 12px" }}>
              {BOOK.title}
            </h1>
            <p style={{ fontFamily: "var(--F)", fontSize: "20px", fontStyle: "italic", color: "var(--charcoal-fg)", margin: "0 0 8px" }}>{BOOK.subtitle}</p>
            <p style={{ fontFamily: "var(--U)", fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--charcoal-fg-muted)", margin: "0 0 4px" }}>
              {PRESS_AUTHOR}
            </p>
            <p style={{ fontFamily: "var(--U)", fontSize: "12px", letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--mustard)", margin: "0 0 28px" }}>
              {PRESS_PUBLISHER}
            </p>
            <PressBookCta book={BOOK} />
          </div>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <p style={{ fontFamily: "var(--F)", fontSize: "26px", lineHeight: 1.4, color: "var(--ink)", margin: "0 0 28px" }}>
            The conversation about the decline of Christianity in America almost always starts in the wrong century.
          </p>
          <div style={body}>
            <p style={{ margin: "0 0 1.2em" }}>
              It starts with 1979, or 1973, or 1962. Those are real dates, and none of them is the one that matters. The arrangement now ending in our lifetime is far older than the country, and most of us were formed inside it without ever being told its name.
            </p>
            <p style={{ margin: 0 }}>
              <em>The End of Christian America</em> asks how that arrangement was built, what it cost the church to live inside it, and what faithfulness looks like once a Christian culture is no longer the air everyone breathes.
            </p>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={h2}>Inside the book</h2>
          <p style={{ ...body, margin: "0 0 8px" }}>
            {PARTS.reduce((n, p) => n + p.chapters.length, 0)} chapters in three parts, each with questions for a small group or for one reader.
          </p>
          {PARTS.map((p, i) => (
            <div key={p.part} style={{ margin: "24px 0 0" }}>
              <h3 style={{ fontFamily: "var(--F)", fontSize: "22px", fontWeight: 500, color: "var(--ink)", margin: "0 0 6px" }}>
                {p.part}: {p.title}
              </h3>
              <ol start={1 + PARTS.slice(0, i).reduce((n, q) => n + q.chapters.length, 0)} style={{ ...body, margin: 0, paddingLeft: "1.6em" }}>
                {p.chapters.map((c) => <li key={c} style={{ padding: "3px 0" }}>{c}</li>)}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={h2}>Read James on this now</h2>
          <p style={{ ...body, margin: "0 0 20px" }}>{essays.length} essays on the subject of the book, open to read, in order.</p>
          <ol style={{ margin: 0, paddingLeft: "1.4em", fontFamily: "var(--F)", fontSize: "20px", lineHeight: 1.35, color: "var(--ink)" }}>
            {essays.map((e) => (
              <li key={e.slug} style={{ padding: "12px 0" }}>
                <Link href={`/writing/${e.slug}`}>{e.title}</Link>
                {e.line && <span style={{ display: "block", marginTop: 4, fontFamily: "var(--B)", fontSize: "16px", lineHeight: 1.6, color: "var(--ink-muted)" }}>{e.line}</span>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={h2}>About the author</h2>
          <p style={{ ...body, margin: 0 }}>{PRESS_BIO}</p>
        </div>
      </section>

      <BookNextSteps slug="the-end-of-christian-america" showNewsletter={false} showSupport={false} />
    </Layout>
  );
}
