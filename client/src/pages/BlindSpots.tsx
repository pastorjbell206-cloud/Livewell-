/**
 * Blind Spots, LiveWell Press. Preview copy for James to review.
 * The earlier PDF and EPUB stay in the repo and are not linked.
 * Price, ISBN, page count, and release date stay null until they exist.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import Place from "@/components/art/Place";
import { SEOMeta, getBreadcrumbSchema } from "@/components/SEOMeta";
import { BookNextSteps } from "@/components/BookNextSteps";
import { PressBookCta } from "@/components/PressBookCta";
import { PRESS_BIO, PRESS_AUTHOR, PRESS_PUBLISHER, PRESS_BOOKS, pressBookSchema } from "@/lib/pressBooks";
import { SITE_URL } from "@/lib/site";

const BOOK = PRESS_BOOKS["blind-spots"];

const eyebrow: React.CSSProperties = {
  fontFamily: "var(--U)", fontSize: "0.75rem", fontWeight: 500, textTransform: "uppercase",
  letterSpacing: "0.18em", color: "var(--mustard-text)",
};

export default function BlindSpots() {
  return (
    <Layout>
      <SEOMeta
        title="Blind Spots: How Christians Misread the Bible"
        description="Why sincere Christians in every generation misread the Bible, and how to read it with humility. A book by James C. Bell, from LiveWell Press."
        image={`${SITE_URL}${BOOK.ogImage}`}
        url={`${SITE_URL}/books/blind-spots`}
        type="book"
        author="James C. Bell"
        structuredData={[
          pressBookSchema(BOOK),
          getBreadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "Books", url: `${SITE_URL}/books` },
            { name: "Blind Spots", url: `${SITE_URL}/books/blind-spots` },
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
            style={{ width: "100%", height: "auto", borderRadius: "var(--radius-sm)", boxShadow: "var(--shadow-lg, 0 16px 48px rgba(0,0,0,.45))" }}
          />
          <div>
            <Place path="/books/blind-spots" dark style={{ margin: 0 }} />
            <h1 style={{ fontFamily: "var(--F)", fontSize: "clamp(32px, 4.6vw, 52px)", fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.02em", margin: "16px 0 12px" }}>
              Blind Spots
            </h1>
            <p style={{ fontFamily: "var(--F)", fontSize: "20px", fontStyle: "italic", color: "var(--charcoal-fg)", margin: "0 0 8px" }}>
              How Christians Misread the Bible and How to See Clearly
            </p>
            <p style={{ fontFamily: "var(--U)", fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--charcoal-fg-muted)", margin: "0 0 4px" }}>
              {PRESS_AUTHOR}
            </p>
            <p style={{ fontFamily: "var(--U)", fontSize: "12px", letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--mustard)", margin: "0 0 16px" }}>
              {PRESS_PUBLISHER}
            </p>
            <p style={{ fontFamily: "var(--F)", fontSize: "22px", lineHeight: 1.35, margin: "0 0 28px" }}>
              Every generation of Christians has been sure it was reading the Bible correctly.
            </p>
            <PressBookCta book={BOOK} />
          </div>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <p style={{ fontFamily: "var(--F)", fontSize: "26px", lineHeight: 1.4, color: "var(--ink)", margin: "0 0 28px" }}>
            He was not a monster. That is the point.
          </p>
          <div style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.75, color: "var(--ink)" }}>
            <p style={{ margin: "0 0 1.2em" }}>
              The slaveholder kept a Bible on his desk. The German Christian sang in church. The Pharisee knew the Law by heart. None of them thought he was resisting God. Each one read Scripture sincerely, wrapped his culture’s conviction in chapter and verse, and called the result obedience.
            </p>
            <p style={{ margin: "0 0 1.2em" }}>
              <em>Blind Spots</em> is about how that happens, and how it is happening now. American Christianity has been captured by political and cultural frameworks, on the right and on the left. The capture doesn’t feel like capture from the inside. It feels like faithfulness. This book is a diagnosis, not a denunciation. It turns the lamp on the reader’s own camp first, and on the writer’s.
            </p>
            <p style={{ margin: "0 0 1.2em" }}>
              The question it presses is simple and uncomfortable: what will our grandchildren say we missed?
            </p>
            <p style={{ margin: "0 0 1.2em", fontStyle: "italic" }}>
              Every generation is sure it is the exception. Ours is not.
            </p>
            <p style={{ margin: "0 0 1.2em" }}>
              The book doesn’t end in accusation. Scripture assumes God’s people will be wrong, and it builds in the means of correction: prophets, confession, and a community that reads the Bible together and against itself. The way out is not certainty. It’s accountability, before God and before one another.
            </p>
            <p style={{ margin: 0 }}>
              <Link href="/writing/blind-spots">Read a free essay first</Link>.
            </p>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <div style={eyebrow}>Who it is for</div>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "10px 0 18px" }}>
            <em>Blind Spots</em> is written for
          </h2>
          <ul style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.6, color: "var(--ink)", margin: 0, paddingLeft: "1.2em" }}>
            <li style={{ margin: "0 0 0.7em" }}>Pastors and small-group leaders who teach the Bible and want an honest way to examine their own reading.</li>
            <li style={{ margin: "0 0 0.7em" }}>Students and newer readers of Scripture who have noticed that sincere Christians disagree and want to know why.</li>
            <li>Any believer who wants to hold the Bible with both conviction and humility.</li>
          </ul>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <div style={eyebrow}>What is inside</div>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "10px 0 22px" }}>
            From the mechanism to the correction
          </h2>
          <p style={{ fontFamily: "var(--F)", fontSize: "20px", margin: "0 0 8px" }}>Introduction: Every Generation Was Sure It Was Right</p>
          <h3 style={{ fontFamily: "var(--F)", fontSize: "22px", fontWeight: 500, margin: "22px 0 8px" }}>Part One: The Mechanism</h3>
          <ol style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.55, margin: 0, paddingLeft: "1.3em" }}>
            <li>You Are Not the Exception</li>
            <li>How the Bible Gets Translated by the Room You're In</li>
            <li>The Monster Is Never the One in the Mirror</li>
            <li>The Organized Blind Spot</li>
          </ol>
          <h3 style={{ fontFamily: "var(--F)", fontSize: "22px", fontWeight: 500, margin: "22px 0 8px" }}>Part Two: The Distortions</h3>
          <ol start={5} style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.55, margin: 0, paddingLeft: "1.3em" }}>
            <li>When Fear Becomes Theology</li>
            <li>
              The Progressive Blind Spot. <Link href="/writing/the-progressive-blind-spot">Read the essay version of this chapter</Link>.
            </li>
            <li>
              The Conservative Blind Spot. <Link href="/writing/the-conservative-blind-spot">Read the essay version of this chapter</Link>.
            </li>
          </ol>
          <h3 style={{ fontFamily: "var(--F)", fontSize: "22px", fontWeight: 500, margin: "22px 0 8px" }}>Part Three: The Correction</h3>
          <ol start={8} style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.55, margin: 0, paddingLeft: "1.3em" }}>
            <li>The Bible Assumes You Will Be Wrong</li>
            <li>What If We're Wrong?</li>
            <li>What Humility Actually Looks Like</li>
          </ol>
          <p style={{ fontFamily: "var(--F)", fontSize: "20px", margin: "22px 0 8px" }}>Conclusion: The Question You Have to Answer</p>
          <p style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.6, margin: 0 }}>
            Back of the book: Appendix A, The Verses We Got Wrong. Appendix B, How to Read the Bible. Appendix C, Recommended Reading. Discussion Questions. Notes and Sources.
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "0 0 16px" }}>
            Read more on reading the Bible well
          </h2>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.5 }}>
            <li style={{ margin: "0 0 0.9em" }}>
              <Link href="/books/blind-spots-kit">Blind Spots church study kit</Link>. Eight sessions for a church group. <Link href="/books/blind-spots-kit/sample">Read the free Session 1 sample</Link>.
            </li>
            <li style={{ margin: "0 0 0.9em" }}>
              <Link href="/study/how-to-study">How to Study the Bible, in Seven Steps</Link>. A short method you can use this week.
            </li>
            <li style={{ margin: "0 0 0.9em" }}>
              <Link href="/tools/which-lens">What Shapes How You Read the Bible? A Self-Check</Link>. Thirteen honest choices that show which lens you read through.
            </li>
            <li style={{ margin: "0 0 0.9em" }}>
              <Link href="/study/bible/guides">Guides to Reading the Bible</Link>. What the Bible is, how we got the text, why translations differ, and how to read it.
            </li>
            <li>
              <Link href="/how-tos/sf-how-to-actually-read-the-bible">How to Actually Read the Bible</Link>. A practical guide for ordinary reading.
            </li>
          </ul>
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

      <section style={{ background: "var(--charcoal)", color: "var(--charcoal-fg)", padding: "var(--s-5) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto", fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.6 }}>
          <p style={{ margin: "0 0 8px" }}>
            <Link href="/books" style={{ color: "var(--charcoal-fg)" }}>All books</Link>
          </p>
          <p style={{ margin: 0 }}>
            <Link href="/start" style={{ color: "var(--charcoal-fg)" }}>New here? Start here</Link>
          </p>
        </div>
      </section>

      <BookNextSteps slug="blind-spots" showNewsletter={false} showSupport={false} />
    </Layout>
  );
}
