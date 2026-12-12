/**
 * Why Believe?, LiveWell Press. The description is the page's earlier text,
 * retitled. The PDF and EPUB stay in the repo and are not linked.
 */
import Layout from "@/components/Layout";
import Place from "@/components/art/Place";
import { SEOMeta, getBreadcrumbSchema } from "@/components/SEOMeta";
import { BookNextSteps } from "@/components/BookNextSteps";
import { PressBookCta } from "@/components/PressBookCta";
import { PRESS_AUTHOR, PRESS_BIO, PRESS_BOOKS, PRESS_PUBLISHER, pressBookSchema } from "@/lib/pressBooks";
import { SITE_URL } from "@/lib/site";

const BOOK = PRESS_BOOKS["why-believe"];

const CHAPTERS: [string, string][] = [
  ["1", "Why Is There Something Rather Than Nothing?"],
  ["2", "Can We Actually Trust the Bible?"],
  ["3", "Who Did Jesus Think He Was?"],
  ["4", "Did Jesus Really Rise from the Dead?"],
  ["5", "If God Is Good, Why Is There So Much Suffering?"],
  ["6", "How Could a Loving God Send People to Hell?"],
  ["7", "Christianity and Science"],
  ["8", "What About People Who've Never Heard?"],
  ["9", "Why Christianity and Not Other Religions?"],
  ["10", "Why Atheism Can't Sustain the Human Heart"],
  ["11", "Every Objection Answered"],
  ["12", "What Does God Actually Want From You?"],
];

const eyebrow: React.CSSProperties = {
  fontFamily: "var(--U)", fontSize: "0.75rem", fontWeight: 500, textTransform: "uppercase",
  letterSpacing: "0.18em", color: "var(--mustard-text)",
};

export default function Believe() {
  return (
    <Layout>
      <SEOMeta
        title="Why Believe? Honest Answers to the Hard Questions About God"
        description="Rational answers to the hardest questions skeptics ask about God, the Bible, the resurrection, suffering, and hell. A book by James C. Bell, from LiveWell Press."
        image={`${SITE_URL}${BOOK.ogImage}`}
        url={`${SITE_URL}/books/why-believe`}
        type="book"
        author="James C. Bell"
        structuredData={[
          pressBookSchema(BOOK),
          getBreadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "Books", url: `${SITE_URL}/books` },
            { name: "Why Believe?", url: `${SITE_URL}/books/why-believe` },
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
            style={{ width: "100%", height: "auto", borderRadius: "var(--radius-sm)" }}
          />
          <div>
            <Place path="/books/why-believe" dark style={{ margin: 0 }} />
            <h1 style={{ fontFamily: "var(--F)", fontSize: "clamp(32px, 4.6vw, 52px)", fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.02em", margin: "16px 0 12px" }}>
              Why Believe?
            </h1>
            <p style={{ fontFamily: "var(--F)", fontSize: "20px", fontStyle: "italic", color: "var(--charcoal-fg)", margin: "0 0 8px" }}>
              Honest Answers to the Hard Questions About God
            </p>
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
          <div style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.75, color: "var(--ink)" }}>
            <p style={{ margin: "0 0 1.2em" }}>
              Why Believe? is for the reader whose questions have outgrown the answers they were handed in church, and for the skeptic who suspects Christianity can't survive an honest cross-examination. James C. Bell takes the hardest questions one at a time: why there is something rather than nothing, whether the Bible can be trusted, who Jesus thought he was, whether the resurrection happened, why a good God allows suffering, and how anyone could speak of hell.
            </p>
            <p style={{ margin: "0 0 1.2em" }}>
              Every objection is stated the way the people who hold it would state it, and the atheists are quoted at their strongest.
            </p>
            <p style={{ margin: 0, fontWeight: 600 }}>It doesn't ask you to stop thinking. It asks you to keep going.</p>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <div style={eyebrow}>What's Inside</div>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "10px 0 28px" }}>
            Twelve questions, from the cosmos to the cross
          </h2>
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {CHAPTERS.map(([num, title], i) => (
              <li key={i} style={{ display: "flex", gap: "16px", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ fontFamily: "var(--U)", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--mustard-text)", flex: "0 0 96px", paddingTop: "3px" }}>
                  {/^[A-Z]/.test(num) && num.length > 4 ? num : `Chapter ${num}`}
                </span>
                <span style={{ fontFamily: "var(--F)", fontSize: "19px", color: "var(--ink)", lineHeight: 1.3 }}>{title}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "0 0 12px" }}>
            About the author
          </h2>
          <p style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.7, color: "var(--ink)", margin: 0 }}>
            {PRESS_BIO}
          </p>
        </div>
      </section>

      <BookNextSteps slug="why-believe" showNewsletter={false} showSupport={false} />
    </Layout>
  );
}
