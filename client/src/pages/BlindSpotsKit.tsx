/**
 * Church study kit for Blind Spots. The free Session 1 sample is public.
 * No checkout, no buy button, and no on-sale date.
 */
import { REFUND_DAYS, REFUND_HREF } from "@/lib/refunds";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import Place from "@/components/art/Place";
import { SEOMeta, getBreadcrumbSchema } from "@/components/SEOMeta";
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

const SAMPLE = "/books/blind-spots-kit/sample";
const SAMPLE_PDF = "/downloads/blind-spots-session-1-sample.pdf";

const eyebrow: React.CSSProperties = {
  fontFamily: "var(--U)",
  fontSize: "0.75rem",
  fontWeight: 500,
  textTransform: "uppercase",
  letterSpacing: "0.18em",
  color: "var(--mustard-text)",
};

const prose: React.CSSProperties = {
  fontFamily: "var(--B)",
  fontSize: "18px",
  lineHeight: 1.75,
  color: "var(--ink)",
};

export default function BlindSpotsKit() {
  return (
    <Layout>
      <SEOMeta
        title="Blind Spots: An Eight-Session Study for Churches | LiveWell Press"
        description="An eight-session church study on how sincere Christians misread the Bible without seeing it, and what Scripture builds to correct us. Free sample session, leader guide and workbook, CSB."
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
          <p style={{ fontFamily: "var(--F)", fontSize: "22px", lineHeight: 1.35, margin: "0 0 16px" }}>
            A church study on how sincere Christians go wrong without seeing it, and what Scripture builds to correct us
          </p>
          <p style={{ fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.6, margin: "0 0 22px" }}>
            Based on the book <em>Blind Spots: How Christians Misread the Bible and How to See Clearly</em> by James C. Bell (LiveWell Press).
          </p>
          <Link href={SAMPLE} className="btn btn--on-dark">Read the free sample session</Link>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto", ...prose }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, margin: "0 0 12px" }}>The question</h2>
          <p style={{ margin: "0 0 1.2em" }}>
            Every generation of the church has been sure it was reading the Bible rightly. The slaveholder had chapter and verse. The German Christian had a theology for what he signed. The Pharisee had memorized whole books of Scripture. None of them thought of himself as the problem.
          </p>
          <p style={{ margin: "0 0 1.2em" }}>
            This study asks a harder question of the people in your church, starting with the leaders: what if we are wrong in ways we cannot currently see?
          </p>
          <p style={{ margin: 0 }}>
            In the Introduction to the series, James Bell puts it this way: “What if I’m wrong in ways I can’t currently see?” (“Every Generation Was Sure It Was Right,” March 24, 2026).
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto", ...prose }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, margin: "0 0 12px" }}>What the study is</h2>
          <p style={{ margin: "0 0 1.2em" }}>
            It is a study of the mechanism by which sincere, Bible-reading Christians come to serve something other than what they think they serve. It reads James’s Blind Spots series alongside the Scripture it draws on, and each week ends with one practical step.
          </p>
          <p style={{ margin: 0 }}>
            It is not a debate about who is right, and it is not a tool for finding fault with other churches or other people. Each participant examines their own side first. That is the rule of the room, and it does not pretend every side stands in the same place.
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, color: "var(--ink)", margin: "0 0 16px" }}>The eight sessions</h2>
          <ol style={{ margin: 0, paddingLeft: "1.2em", fontFamily: "var(--F)", fontSize: "20px", lineHeight: 1.45, color: "var(--ink)" }}>
            {SESSIONS.map((title) => (
              <li key={title} style={{ margin: "0 0 0.55em" }}>{title}</li>
            ))}
          </ol>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto", ...prose }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, margin: "0 0 12px" }}>What your church receives</h2>
          <ul style={{ margin: "0 0 1.2em", paddingLeft: "1.2em" }}>
            <li>A leader guide for all eight sessions, with a timed 90-minute plan, the Scripture passages printed in full, discussion questions with leader notes, the weekly exercise, prayer prompts and pastoral cautions.</li>
            <li>A participant workbook with the readings, Scripture, reflection prompts, group questions, weekly exercises and notes pages.</li>
            <li>A one-page leader quick-start.</li>
            <li>A license to print the workbook for every participant and the leader guide for every leader.</li>
            <li>Updates to the eight-session study, sent to licensed churches.</li>
            <li>The ten-session edition, at no extra cost, when it is released.</li>
          </ul>
          <p style={{ margin: 0 }}>
            Scripture is quoted in the Christian Standard Bible (CSB). The leader needs no training in theology. The leader does need the willingness to be examined by the same questions as everyone else.
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto", ...prose }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, margin: "0 0 12px" }}>Who it is for</h2>
          <p style={{ margin: 0 }}>
            Adult small groups, Sunday classes, elders’ and deacons’ studies, and reading groups. Each session runs about 90 minutes.
          </p>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, margin: "1.6em 0 12px" }}>Planning for Lent</h2>
          <p style={{ margin: 0 }}>
            Lent 2027 begins on Ash Wednesday, February 10, and Easter is March 28. Eight sessions are longer than Lent’s six Sundays, so a church can start on January 31 and finish on Palm Sunday, or start on the first Sunday in Lent and finish two weeks after Easter. The study also works in any other season.
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto", ...prose }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, margin: "0 0 12px" }}>License and price</h2>
          <p style={{ margin: "0 0 1em" }}>
            One license covers every group in one congregation, including every campus of one church.
          </p>
          <ul style={{ margin: "0 0 1.2em", paddingLeft: "1.2em" }}>
            <li>$149 per congregation</li>
            <li>$79 for churches under 100</li>
          </ul>
          <p style={{ margin: 0 }}>
            The license has no end date. If the kit is not right for your congregation, write within {REFUND_DAYS} days of purchase and you will get the full price back. <Link href={REFUND_HREF}>The whole refund policy</Link>.
          </p>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, margin: "1.6em 0 12px" }}>Licensing</h2>
          <p style={{ margin: 0 }}>The kit opens for licensing in January 2027.</p>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto", ...prose }}>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "30px", fontWeight: 500, margin: "0 0 12px" }}>Try it first</h2>
          <p style={{ margin: "0 0 1.2em" }}>
            Read Session 1, “The Idol on the Altar,” complete with the leader pages and the participant pages, free.
          </p>
          <p style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 22px", margin: "0 0 1.2em" }}>
            <Link href={SAMPLE} className="btn">Read the free sample session</Link>
            <a href={SAMPLE_PDF}>Download the sample as a PDF</a>
          </p>
          <p style={{ margin: 0 }}>
            Anyone may print the free sample and share it, as long as it is kept whole and unchanged, including its title page.
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone-warm)", padding: "var(--s-5) var(--s-4)" }}>
        <p style={{ maxWidth: "var(--w-prose)", margin: "0 auto", fontFamily: "var(--B)", fontSize: "15px", lineHeight: 1.6, color: "var(--ink-muted)" }}>
          Scripture quotations marked CSB have been taken from the Christian Standard Bible®, Copyright © 2017 by Holman Bible Publishers. Used by permission. Christian Standard Bible® and CSB® are federally registered trademarks of Holman Bible Publishers.
        </p>
      </section>
    </Layout>
  );
}
