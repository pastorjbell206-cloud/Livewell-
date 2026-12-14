/**
 * A Higher Allegiance, LiveWell Press. The description is the page's earlier
 * text, retitled. The PDF and EPUB stay in the repo and are not linked.
 * The folder id under /ebook/ does not change.
 */
import Layout from "@/components/Layout";
import Place from "@/components/art/Place";
import { SEOMeta, getBreadcrumbSchema } from "@/components/SEOMeta";
import { BookNextSteps } from "@/components/BookNextSteps";
import { PressBookCta } from "@/components/PressBookCta";
import { PRESS_AUTHOR, PRESS_BIO, PRESS_BOOKS, PRESS_PUBLISHER, pressBookSchema } from "@/lib/pressBooks";
import { SITE_URL } from "@/lib/site";
import NarratedFilm from "@/components/NarratedFilm";
import RemakesHere from "@/components/RemakesHere";

const BOOK = PRESS_BOOKS["a-higher-allegiance"];

const CHAPTERS: [string, string][] = [
  ["Introduction", "Not Persecuted—Seduced"],
  ["One", "Zanah: When You Keep the Vows and Give Away the Heart"],
  ["Two", "Chariots Aren’t Evil—But They Aren’t Ultimate"],
  ["Three", "The Messiah You Want vs. the Messiah You Need"],
  ["Four", "“Jesus Is Lord”—The Most Dangerous Sentence in the Empire"],
  ["Five", "Civil Religion: When a Nation Borrows Sacred Words"],
  ["Six", "How Christian Nationalism Quietly Rewrites Doctrine"],
  ["Seven", "Constantine’s Bargain: Protection and Its Price"],
  ["Eight", "Germany’s Warning: Baptized Nationalism and Moral Catastrophe"],
  ["Nine", "The Generational Cost: When Hypocrisy Makes the Gospel Unbelievable"],
  ["Ten", "Cross and Sword: Two Theologies of Power"],
  ["Conclusion", "Repent, Not Retreat"],
  ["Afterword", "A Confession and an Invitation"],
];

const eyebrow: React.CSSProperties = {
  fontFamily: "var(--U)", fontSize: "0.75rem", fontWeight: 500, textTransform: "uppercase",
  letterSpacing: "0.18em", color: "var(--mustard-text)",
};

export default function WhenGodBlessAmerica() {
  return (
    <Layout>
      <SEOMeta
        title="A Higher Allegiance: Reclaiming Jesus from Political Idolatry"
        description="A pastor's critique of political idolatry in the American church, drawn from Scripture, from church history, and from inside the sanctuary. A book by James C. Bell, from LiveWell Press."
        image={`${SITE_URL}${BOOK.ogImage}`}
        url={`${SITE_URL}/books/a-higher-allegiance`}
        type="book"
        author="James C. Bell"
        structuredData={[
          pressBookSchema(BOOK),
          getBreadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "Books", url: `${SITE_URL}/books` },
            { name: "A Higher Allegiance", url: `${SITE_URL}/books/a-higher-allegiance` },
          ]),
        ]}
      />

      {/* HERO */}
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
            <Place path="/books/a-higher-allegiance" dark style={{ margin: 0 }} />
            <h1 style={{ fontFamily: "var(--F)", fontSize: "clamp(32px, 4.6vw, 52px)", fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.02em", margin: "16px 0 12px" }}>
              A Higher Allegiance
            </h1>
            <p style={{ fontFamily: "var(--F)", fontSize: "20px", fontStyle: "italic", color: "var(--charcoal-fg)", margin: "0 0 8px" }}>
              Reclaiming Jesus from Political Idolatry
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

      <NarratedFilm page="/books/a-higher-allegiance" band="warm" />
      <RemakesHere page="/books/a-higher-allegiance" />

      {/* PITCH */}
      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <p style={{ fontFamily: "var(--F)", fontSize: "26px", lineHeight: 1.4, color: "var(--ink)", margin: "0 0 28px" }}>
            American Christianity is not mainly being persecuted. It is being seduced.
          </p>
          <div style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.75, color: "var(--ink)" }}>
            <p style={{ margin: "0 0 1.2em" }}>
              Many believers have quietly begun to place their practical trust in power, policy, and national strength rather than in Christ. The language of faith is still there, and so are the rituals and the worship, but the heart has moved.
            </p>
            <p style={{ margin: "0 0 1.2em" }}>
              In <em>A Higher Allegiance</em>, James C. Bell writes to the church in America as a pastor inside it, drawing on Scripture, church history, and what he has watched happen in his own sanctuary. He exposes how patriotism can become practical salvation, how fear can rewrite doctrine, and how the cross confronts every attempt to turn Jesus into a mascot for political power.
            </p>
            <p style={{ margin: 0, fontWeight: 600 }}>
              This book won't tell you who to vote for. It asks who you worship.
            </p>
          </div>
        </div>
      </section>

      {/* CONTENTS */}
      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <div style={eyebrow}>What’s Inside</div>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "10px 0 28px" }}>
            Thirteen movements, from Hosea to the cross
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

      <section style={{ background: "var(--bone)", padding: "0 var(--s-4) var(--s-6)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "0 0 12px" }}>
            About the author
          </h2>
          <p style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.7, color: "var(--ink)", margin: 0 }}>
            {PRESS_BIO}
          </p>
        </div>
      </section>

      <BookNextSteps slug="a-higher-allegiance" showNewsletter={false} showSupport={false} />
    </Layout>
  );
}
