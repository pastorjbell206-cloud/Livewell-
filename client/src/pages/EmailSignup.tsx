/**
 * /subscribe — one email field, posted straight to Substack.
 *
 * The page used to ask the reader to pick an audience before the field
 * would submit, then save the address here and open Substack in a new tab.
 * Nothing on this site sends email. Substack does. The audience cards stay
 * available to the diagnostic (SegmentedSignup); this page no longer asks.
 *
 * The page promises only what happens: no pace, no matched first essay.
 * Everyone who confirms on Substack gets the same newsletter.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { SubstackSignupForm } from "@/components/SubstackSignupForm";
import { channelUrl } from "@/lib/channels";
import { SUBSTACK_URL } from "@/lib/site";

export default function EmailSignup() {
  const substack = channelUrl("substack") ?? SUBSTACK_URL;
  return (
    <Layout>
      <SEOMeta
        title="Subscribe"
        description="Get James Bell's new essays by email through Substack. Enter your email, confirm the message Substack sends, and read from your inbox."
        url="https://www.livewellbyjamesbell.co/subscribe"
        keywords="subscribe, Substack, newsletter, theology essays, James Bell"
      />

      <PageHead
        title="New essays by email"
        line="Enter your email. Substack sends a message to confirm, and the essays come from there. You can leave at any time."
        plate="quill"
        width="var(--w-content)"
      />

      <section style={{ background: "var(--bone)", padding: "56px var(--gutter)" }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <SubstackSignupForm source="subscribe-page" />
          <p className="ss-note">
            Your email goes to Substack.{" "}
            <a href={substack} target="_blank" rel="noopener noreferrer">
              Read on Substack first
            </a>
          </p>
        </div>
      </section>

      {/* The essays are open now. Unchanged. */}
      <section style={{ background: "var(--bone-warm)", padding: "72px var(--gutter)" }}>
        <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
          <p style={{ fontFamily: "var(--U)", fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase" as const, color: "var(--mustard-text)", marginBottom: 20 }}>
            Prefer to read at your own pace
          </p>
          <h2 style={{ fontFamily: "var(--F)", fontSize: "clamp(24px, 3vw, 36px)", fontWeight: 400, color: "var(--ink)", marginBottom: 16 }}>
            The essays are open now
          </h2>
          <p style={{ fontFamily: "var(--B)", fontSize: "16px", color: "var(--ink-muted)", lineHeight: 1.7, maxWidth: "54ch", margin: "0 auto 32px" }}>
            Longer essays, grouped by subject, with one to start with.
            Read them at your own pace, no inbox required.
          </p>
          <Link href="/writing" className="btn">
            Read the essays
          </Link>
        </div>
      </section>
    </Layout>
  );
}
