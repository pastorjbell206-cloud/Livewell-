/**
 * /contact: a direct line to James. The same form as /speaking (posting to
 * /api/contact, which exists only in api/index.ts), his email, and his city.
 * A message form is not crisis care, so the way to real help sits beside it.
 */
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import CrisisNote from "@/components/CrisisNote";
import FollowRow from "@/components/FollowRow";
import ContactForm, { CONTACT_EMAIL } from "@/components/ContactForm";

const gutter = "var(--gutter)";

const p = { fontFamily: "var(--B)", fontSize: "17px", lineHeight: 1.7, color: "var(--ink-muted)", margin: "0 0 var(--s-2)" } as const;
const link = { color: "var(--ink)", textDecoration: "none", borderBottom: "1px solid var(--mustard)", paddingBottom: "1px" } as const;

export default function Contact() {
  return (
    <Layout>
      <SEOMeta
        title="Contact James Bell | LiveWell"
        description="Write to James Bell. A message sent here is saved for him to read, and his address is on the page. To ask him to speak or preach, see the speaking page."
        url="https://www.livewellbyjamesbell.co/contact"
      />

      <PageHead door="About" doorHref="/about" title="Write to James" titleId="contact-title" line="A message sent here is saved for James to read." plate="letter" />

      <section aria-labelledby="contact-title" style={{ background: "var(--bone)", padding: `var(--s-4) ${gutter} var(--s-6)` }}>
        <div style={{ maxWidth: "var(--w-default)", margin: "0 auto" }} className="contact-grid">
          <div style={{ maxWidth: "44ch" }}>
            <p style={p}>If it cannot wait, write to the address below.</p>
            <p style={p}>
              Email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} style={link}>
                {CONTACT_EMAIL}
              </a>
              <br />
              Fenton, Michigan
            </p>
            <p style={p}>
              Asking James to speak or preach?{" "}
              <Link href="/speaking" style={link}>
                The speaking page
              </Link>{" "}
              has the details.
            </p>
            <div style={{ marginTop: "var(--s-4)", paddingTop: "var(--s-3)", borderTop: "1px solid var(--border)" }}>
              <CrisisNote />
            </div>
          </div>
          <div className="contact-grid__form">
            {/* Named for a screen reader, so the page steps h1, h2 before the footer's h3s (the audit of 2026-12-02). */}
            <h2 className="sr-only">Send a message</h2>
            <ContactForm idPrefix="contact" />
          </div>
          {/* The other ways to follow him come after the form: on a phone the reader who came to write reaches the form sooner. */}
          <FollowRow style={{ maxWidth: "44ch", margin: 0, paddingTop: "var(--s-3)", borderTop: "1px solid var(--border)" }} />
        </div>
      </section>

      <style>{`.contact-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:var(--s-4) var(--s-5);align-items:start}.contact-grid__form{grid-column:2;grid-row:1 / span 2}@media (max-width:860px){.contact-grid{grid-template-columns:minmax(0,1fr)}.contact-grid__form{grid-column:auto;grid-row:auto}}`}</style>
    </Layout>
  );
}
