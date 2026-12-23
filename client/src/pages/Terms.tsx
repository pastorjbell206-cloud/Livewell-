import Layout from "@/components/Layout";
import { Link } from "wouter";
import { REFUND_POLICY } from "@/lib/refunds";
import { SEOMeta } from "@/components/SEOMeta";

export default function Terms() {
  return (
    <Layout>
      <SEOMeta title="Terms of Use and Refunds" description="A full refund within 60 days on anything bought from LiveWell, for any reason, and the terms of use for the site." />
      <div className="wrap" style={{ maxWidth: "800px", padding: "60px 32px" }}>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", fontFamily: "var(--F)", fontWeight: 300, marginBottom: "32px", color: "var(--ink)" }}>
          Terms of Use
        </h1>
        <div style={{ fontFamily: "var(--B)", fontSize: "16px", lineHeight: "1.8", color: "var(--ink2)" }}>
          <p style={{ marginBottom: "20px" }}><strong>Last updated:</strong> December 2026</p>
          {/* First, so a buyer who follows "refund policy" lands on it. */}
          <h2 id="refunds" style={{ fontSize: "22px", fontFamily: "var(--F)", fontWeight: 600, margin: "32px 0 12px", color: "var(--ink)", scrollMarginTop: "90px" }}>Purchases and Refunds</h2>
          <p style={{ marginBottom: "16px" }}>Ebooks and study guides are files you download right after you pay. Stripe handles the payment, and LiveWell never sees your full card number.</p>
          {REFUND_POLICY.map((p) => (
            <p key={p} style={{ marginBottom: "16px" }}>{p}</p>
          ))}
          <p style={{ marginBottom: "16px" }}>To ask for a refund, use the <Link href="/contact" style={{ color: "var(--mustard-text)", textDecoration: "underline" }}>contact page</Link>. Give the email address you paid with and the name of what you bought.</p>
          <h2 style={{ fontSize: "22px", fontFamily: "var(--F)", fontWeight: 600, margin: "32px 0 12px", color: "var(--ink)" }}>Content</h2>
          <p style={{ marginBottom: "16px" }}>All articles, essays, and written content on this site are the intellectual property of James Bell unless otherwise noted. You may share links to articles freely. Reproducing full articles requires written permission.</p>
          <h2 style={{ fontSize: "22px", fontFamily: "var(--F)", fontWeight: 600, margin: "32px 0 12px", color: "var(--ink)" }}>Fair Use</h2>
          <p style={{ marginBottom: "16px" }}>Brief quotations for purposes of commentary, criticism, teaching, or scholarship are encouraged and welcomed. Please attribute the source when quoting.</p>
          <h2 style={{ fontSize: "22px", fontFamily: "var(--F)", fontWeight: 600, margin: "32px 0 12px", color: "var(--ink)" }}>Disclaimer</h2>
          <p style={{ marginBottom: "16px" }}>The content on this site is provided for informational and spiritual edification purposes. It is not a substitute for professional counseling, legal, or medical advice.</p>
          <h2 style={{ fontSize: "22px", fontFamily: "var(--F)", fontWeight: 600, margin: "32px 0 12px", color: "var(--ink)" }}>Contact</h2>
          <p style={{ marginBottom: "16px" }}>For questions about these terms, contact us at{" "}<a href="mailto:pastorjbell206@gmail.com" style={{ color: "var(--mustard-text)", textDecoration: "underline" }}>pastorjbell206@gmail.com</a>.</p>
        </div>
      </div>
    </Layout>
  );
}
