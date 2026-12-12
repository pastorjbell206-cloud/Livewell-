/**
 * Church study kit for Blind Spots. No checkout. The Session 1 sample
 * is not public. License terms are not final.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import Place from "@/components/art/Place";
import { SEOMeta, getBreadcrumbSchema } from "@/components/SEOMeta";
import { SubstackSignupForm } from "@/components/SubstackSignupForm";
import { PRESS_AUTHOR, PRESS_PUBLISHER } from "@/lib/pressBooks";
import { SITE_URL } from "@/lib/site";

const SESSIONS = [
  "The Idol on the Altar",
  "The Exemption Is the Symptom",
  "The Room That Translates for You",
  "The Clerk, Not the Monster",
  "Who Is Allowed to Challenge Us Here?",
  "When Fear Becomes Theology",
  "The Mirror Held to Both Sides",
  "Not Certainty, Accountability",
];

const eyebrow: React.CSSProperties = {
  fontFamily: "var(--U)",
  fontSize: "0.75rem",
  fontWeight: 500,
  textTransform: "uppercase",
  letterSpacing: "0.18em",
  color: "var(--mustard-text)",
};

export default function BlindSpotsKit() {
  return (
    <Layout>
      <SEOMeta
        title="Blind Spots Church Study Kit"
        description="An eight-session study for churches, based on Blind Spots by James C. Bell. $149 per congregation, or $79 for churches under 100. Full terms coming soon."
        url={`${SITE_URL}/books/blind-spots-kit`}
        type="website"
        structuredData={getBreadcrumbSchema([
          { name: "Home", url: SITE_URL },
          { name: "Books", url: `${SITE_URL}/books` },
          { name: "Blind Spots", url: `${SITE_URL}/books/blind-spots` },
          { name: "Church study kit", url: `${SITE_URL}/books/blind-spots-kit` },
        ])}
      />

      <section style={{ background: "var(--charcoal)", color: "var(--charcoal-fg)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <Place path="/books/blind-spots-kit" dark style={{ margin: 0 }} />
          <p style={{ ...eyebrow, color: "var(--mustard)", margin: "16px 0 8px" }}>Church study kit</p>
          <h1 style={{ fontFamily: "var(--F)", fontSize: "clamp(32px, 4.6vw, 52px)", fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.02em", margin: "0 0 12px" }}>
            Blind Spots: An Eight-Session Study
          </h1>
          <p style={{ fontFamily: "var(--F)", fontSize: "22px", fontStyle: "italic", lineHeight: 1.35, margin: "0 0 12px" }}>
            A church study kit based on the book by {PRESS_AUTHOR} ({PRESS_PUBLISHER}).
          </p>
          <p style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.6, margin: 0 }}>
            <Link href="/books/blind-spots" style={{ color: "var(--mustard)" }}>Blind Spots: How Christians Misread the Bible and How to See Clearly</Link>
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto", fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.75, color: "var(--ink)" }}>
          <p style={{ margin: "0 0 1.2em" }}>
            Blind Spots asks one question of Christians who take Scripture seriously: what if we are wrong in ways we cannot currently see? Over eight sessions, groups follow the Blind Spots series on how sincere Christians have gone wrong in every generation, how that happens, and what Scripture itself builds to correct it.
          </p>
          <p style={{ margin: "0 0 1.2em" }}>
            The study is not a debate about who is right, and it is not an argument for relativism. It is not a way to find fault with other churches or other people. It asks each participant to examine their own side first.
          </p>
          <p style={{ margin: 0 }}>
            It is for adults in a small group, a Sunday class, an elders' or deacons' study, or a reading group. Each session is planned for about 90 minutes, and the guide tells leaders to adjust the times to their group. The leader is a fellow learner, not an expert, and needs no training in theology. The workbook has a short-on-time selection for each session. Sessions assume participants have read that week's post from the Blind Spots series. The workbook links to the posts.
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <div style={eyebrow}>Eight sessions</div>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "10px 0 20px" }}>
            What the group walks through
          </h2>
          <ol style={{ margin: "0 0 28px", paddingLeft: "1.2em", fontFamily: "var(--F)", fontSize: "20px", lineHeight: 1.45, color: "var(--ink)" }}>
            {SESSIONS.map((title) => (
              <li key={title} style={{ margin: "0 0 0.55em" }}>{title}</li>
            ))}
          </ol>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "0 0 12px" }}>
            What is included
          </h2>
          <div style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.7, color: "var(--ink)" }}>
            <p style={{ margin: "0 0 1em" }}>
              A leader guide, with a session plan, discussion questions, and leader notes for each session. A participant workbook, with the Scripture readings, reflection prompts, and a weekly exercise. The workbook prints those readings in the Christian Standard Bible.
            </p>
            <p style={{ margin: 0 }}>
              Lent begins on Ash Wednesday, February 10, 2027. Eight weekly sessions are longer than the six Sundays of Lent, February 14 through Palm Sunday, March 21, so a church may start before Lent, continue past Easter, or use the study in another season. One way is to start Sunday, January 31 and finish on Palm Sunday, March 21. Another is to start Sunday, February 14, take Easter Sunday (March 28) off, and finish Sunday, April 11.
            </p>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <div style={eyebrow}>For a congregation</div>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "10px 0 12px" }}>
            $149, or $79 for churches under 100
          </h2>
          <div style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.7, color: "var(--ink)" }}>
            <p style={{ margin: "0 0 1em" }}>
              The kit is $149 per congregation, or $79 for a church with average weekly attendance under 100.
            </p>
            <p style={{ margin: 0 }}>
              Full terms coming soon.
            </p>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "0 0 12px" }}>
            Questions churches ask
          </h2>
          <div style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.7, color: "var(--ink)" }}>
            <h3 style={{ fontFamily: "var(--F)", fontSize: "22px", fontWeight: 500, margin: "1.2em 0 0.4em" }}>What is the kit?</h3>
            <p style={{ margin: 0 }}>
              An eight-session study for churches, built from the Blind Spots series. It comes with a leader guide and a participant workbook, with Scripture in the Christian Standard Bible. It is based on the book Blind Spots: How Christians Misread the Bible and How to See Clearly.
            </p>
            <h3 style={{ fontFamily: "var(--F)", fontSize: "22px", fontWeight: 500, margin: "1.2em 0 0.4em" }}>Does our leader need special training?</h3>
            <p style={{ margin: 0 }}>
              No. The leader guide assumes a leader who is a fellow learner, not an expert, and who needs no training in theology.
            </p>
            <h3 style={{ fontFamily: "var(--F)", fontSize: "22px", fontWeight: 500, margin: "1.2em 0 0.4em" }}>Do participants read ahead?</h3>
            <p style={{ margin: 0 }}>
              Sessions assume participants have read that week's post from the Blind Spots series. The workbook links to the posts.
            </p>
            <h3 style={{ fontFamily: "var(--F)", fontSize: "22px", fontWeight: 500, margin: "1.2em 0 0.4em" }}>What does a license cover?</h3>
            <p style={{ margin: 0 }}>Full terms coming soon.</p>
          </div>
        </div>
      </section>

      <section style={{ background: "var(--charcoal)", color: "var(--charcoal-fg)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 400, margin: "0 0 12px" }}>
            Tell me when the sample is ready
          </h2>
          <p style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.7, margin: "0 0 20px" }}>
            The Session 1 sample is not public yet. Leave your email and we will tell you when it is ready. Signing up also subscribes you to the free LiveWell newsletter.
          </p>
          <SubstackSignupForm source="kit-blind-spots" buttonLabel="Tell me when the sample is ready" tone="dark" />
          <p style={{ fontFamily: "var(--B)", fontSize: "16px", lineHeight: 1.6, margin: "28px 0 0" }}>
            <Link href="/books/blind-spots" style={{ color: "var(--charcoal-fg)" }}>Back to Blind Spots</Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}
