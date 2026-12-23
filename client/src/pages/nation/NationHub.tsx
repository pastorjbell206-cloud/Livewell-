/**
 * Christ and the Nation (/nation). A sub-hub spanning both prophetic sections,
 * holding the deepest political question on the site: was America founded as a
 * Christian nation, how close each party comes to the Bible, what an Old
 * Testament theocracy actually was and why it cannot be rebuilt, what biblical
 * principles might look like as policy, and the danger of empire. The thesis:
 * the Bible is not a party, no nation is the new Israel, and a coerced biblical
 * government would betray the gospel.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import InnerHead from "@/components/art/InnerHead";
import { StatementBand } from "@/components/EditorialBlocks";
import ITEMS from "@/data/nation-pages.json";
import { getReadEssays } from "@/lib/readProgress";

const wrap = { maxWidth: "var(--w-default)", margin: "0 auto" } as const;
const card = { background: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "var(--s-4)", textDecoration: "none", color: "inherit", display: "block" } as const;


export default function NationHub() {
  // The reader's device-local read memory, so a browsing reader sees which
  // essays they have already finished. Tools (scorecard/policy) never match.
  const readSet = getReadEssays();
  const itemSlug = (href: string) => href.split("/").filter(Boolean).pop() ?? "";
  return (
    <Layout>
      <SEOMeta title="The Bible and American Politics" description="Was America founded as a Christian nation? How close is each party to the Bible? What would a biblical government mean? An even-handed look." url="https://readlivewell.com/nation" />

      <InnerHead path="/nation" title="Christ and the nation" line="The Bible and American politics" plate="arch">
        <p className="pg-head__lede">The Bible is not a party.</p>
        <p className="pg-head__lede">
          America is not the new Israel. Israel's theocracy was a one-time thing that pointed to Christ and cannot be rebuilt, and a biblical government coerced onto a free people would itself betray the gospel. And yet Scripture's vision still judges every party and leaves both the left and the right homeless. What follows tries to look at the Bible, the nation, and power with the same instrument turned on every side, the writer's own included.
        </p>
      </InnerHead>

      <StatementBand tone="light" width="34ch">
        No party is the kingdom, and the danger is never only the other side — it is how badly we want our own to be.
      </StatementBand>

      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4) var(--s-7)" }}>
        <div style={{ ...wrap, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))", gap: "16px" }}>
          {ITEMS.map((it) => (
            <Link key={it.href} href={it.href} style={{ ...card, borderTop: "3px solid var(--mustard)" }}>
              <div className="eyebrow" style={{ color: "var(--mustard-text)", marginBottom: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                <span>{it.kind}</span>
                {readSet.has(itemSlug(it.href)) && <span title="You have read this" style={{ fontWeight: 700, whiteSpace: "nowrap" }}>✓ READ</span>}
              </div>
              <div style={{ fontFamily: "var(--F)", fontSize: "22px", fontWeight: 500, color: "var(--ink)", marginBottom: "8px", lineHeight: 1.2 }}>{it.title}</div>
              <p style={{ fontFamily: "var(--B)", fontSize: "14px", lineHeight: 1.6, color: "var(--ink-muted)" }}>{it.desc}</p>
            </Link>
          ))}
          <div style={{ ...card, background: "var(--charcoal)", borderTop: "3px solid var(--mustard)", color: "var(--charcoal-fg)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <p style={{ fontFamily: "var(--F)", fontSize: "20px", lineHeight: 1.4, color: "var(--charcoal-fg)", marginBottom: "12px" }}>Render to Caesar what is Caesar's. And to God what is God's.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "14px" }}>
              <Link href="/writing?section=faith-and-power" style={{ fontFamily: "var(--U)", fontWeight: 600, color: "var(--mustard)", fontSize: "13px" }}>Faith and Power essays →</Link>
              <Link href="/justice/timeline" style={{ fontFamily: "var(--U)", fontWeight: 600, color: "var(--mustard)", fontSize: "13px" }}>The injustice timeline →</Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
