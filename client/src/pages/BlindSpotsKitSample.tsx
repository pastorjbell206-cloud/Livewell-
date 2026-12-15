/**
 * Free Session 1 of the Blind Spots church study: leader pages and
 * participant pages. The PDF is the same file, including its title page.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import Place from "@/components/art/Place";
import { Markdown } from "@/components/Markdown";
import { SEOMeta, getBreadcrumbSchema } from "@/components/SEOMeta";
import { SITE_URL } from "@/lib/site";
import session from "./blind-spots-session-1.md?raw";

const SAMPLE_PDF = "/downloads/blind-spots-session-1-sample.pdf";

/** Attribution lines in the sample use an em dash as a mark. The page
 *  drops that mark. Scripture keeps the punctuation of the CSB quotation. */
function sessionForPage(markdown: string): string {
  // The sample file marks the two parts with the same heading as the title.
  // On the page the title is the one heading, and the parts sit under it.
  return markdown.replace(/^> — /gm, "> ").replace(/^# Part /gm, "## Part ");
}

export default function BlindSpotsKitSample() {
  return (
    <Layout>
      <SEOMeta
        title="Blind Spots Session 1: The Idol on the Altar | LiveWell Press"
        description="Free sample of Session 1, The Idol on the Altar. Leader pages and participant pages for the Blind Spots church study. Scripture in the CSB."
        url={`${SITE_URL}/books/blind-spots-kit/sample`}
        type="article"
        structuredData={getBreadcrumbSchema([
          { name: "Home", url: SITE_URL },
          { name: "Books", url: `${SITE_URL}/books` },
          { name: "Blind Spots", url: `${SITE_URL}/books/blind-spots` },
          { name: "Church study kit", url: `${SITE_URL}/books/blind-spots-kit` },
          { name: "Session 1 sample", url: `${SITE_URL}/books/blind-spots-kit/sample` },
        ])}
      />

      <section style={{ background: "var(--charcoal)", color: "var(--charcoal-fg)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-read)", margin: "0 auto" }}>
          <Place path="/books/blind-spots-kit/sample" dark style={{ margin: 0 }} />
          <p style={{ margin: "18px 0 0", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 22px" }}>
            <Link href="/books/blind-spots-kit" style={{ color: "var(--charcoal-fg)" }}>Church study kit</Link>
            <a href={SAMPLE_PDF} style={{ color: "var(--mustard)" }}>Download the sample as a PDF</a>
          </p>
        </div>
      </section>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div className="article-body kit-sample" style={{ maxWidth: "var(--w-read)", margin: "0 auto" }}>
          <Markdown>{sessionForPage(session)}</Markdown>
        </div>
      </section>
    </Layout>
  );
}
