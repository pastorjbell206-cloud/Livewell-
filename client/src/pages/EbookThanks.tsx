/**
 * /books/blind-spots/thanks
 * The download page after Stripe Checkout. noindex. Not in the sitemap.
 */
import { useEffect, useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import { EBOOK_HELP_EMAIL } from "@shared/ebookCatalog";
import { SITE_URL } from "@/lib/site";

type Phase =
  | { kind: "checking" }
  | { kind: "paid"; files: { format: string; label: string; url: string }[]; minutes: number; days: number }
  | { kind: "unpaid" }
  | { kind: "refunded" }
  | { kind: "expired"; days: number }
  | { kind: "unavailable" };

function query(): { sessionId: string; order: string } {
  const params = new URLSearchParams(window.location.search);
  return {
    sessionId: params.get("session_id")?.trim() ?? "",
    order: params.get("o")?.trim() ?? "",
  };
}

async function loadPhase(): Promise<Phase> {
  const { sessionId, order } = query();
  if (!sessionId && !order) return { kind: "unpaid" };
  const params = new URLSearchParams();
  if (sessionId) params.set("session_id", sessionId);
  if (order) params.set("o", order);
  let res: Response;
  try {
    res = await fetch(`/api/ebook/links?${params.toString()}`, { cache: "no-store" });
  } catch {
    return { kind: "unavailable" };
  }
  const data: unknown = await res.json().catch(() => null);
  const status = data && typeof data === "object" && "status" in data ? String((data as { status: unknown }).status) : "";
  if (status === "paid" && data && typeof data === "object" && "files" in data) {
    const row = data as { files: { format: string; label: string; url: string }[]; expiresInSeconds?: number; accessDays?: number };
    return {
      kind: "paid",
      files: Array.isArray(row.files) ? row.files : [],
      minutes: Math.max(1, Math.round((row.expiresInSeconds ?? 600) / 60)),
      days: row.accessDays ?? 90,
    };
  }
  if (status === "refunded" || res.status === 403) return { kind: "refunded" };
  if (status === "expired" || res.status === 410) {
    const days = data && typeof data === "object" && "accessDays" in data ? Number((data as { accessDays: unknown }).accessDays) : 90;
    return { kind: "expired", days: Number.isFinite(days) ? days : 90 };
  }
  if (status === "unavailable" || res.status === 503) return { kind: "unavailable" };
  return { kind: "unpaid" };
}

const prose = { fontFamily: "var(--B)", fontSize: "18px", lineHeight: 1.7, color: "var(--ink)", margin: "0 0 16px" } as const;

function initialPhase(): Phase {
  const { sessionId, order } = query();
  if (!sessionId && !order) return { kind: "unpaid" };
  return { kind: "checking" };
}

export default function EbookThanks() {
  const [phase, setPhase] = useState<Phase>(initialPhase);

  useEffect(() => {
    if (phase.kind !== "checking") return;
    let live = true;
    loadPhase().then((next) => {
      if (live) setPhase(next);
    });
    return () => {
      live = false;
    };
  }, [phase.kind]);

  function retry() {
    setPhase({ kind: "checking" });
  }

  return (
    <Layout>
      <SEOMeta
        title="Thank you"
        description="Your copy of Blind Spots is ready to download."
        url={`${SITE_URL}/books/blind-spots/thanks`}
        noindex
      />
      <section style={{ background: "var(--bone)", padding: "var(--s-6) var(--s-4)" }}>
        <div style={{ maxWidth: "var(--w-prose)", margin: "0 auto" }}>
          {phase.kind === "checking" ? (
            <>
              <h1 style={{ fontFamily: "var(--F)", fontWeight: 400, fontSize: "clamp(32px, 4vw, 48px)", margin: "0 0 16px" }}>Thank you</h1>
              <p style={prose} aria-busy="true">
                Checking your payment with Stripe.
              </p>
            </>
          ) : null}

          {phase.kind === "paid" ? (
            <>
              <h1 style={{ fontFamily: "var(--F)", fontWeight: 400, fontSize: "clamp(32px, 4vw, 48px)", margin: "0 0 12px" }}>Thank you</h1>
              <h2 style={{ fontFamily: "var(--F)", fontWeight: 400, fontSize: "26px", margin: "0 0 16px" }}>Your copy of Blind Spots is ready.</h2>
              <p style={prose}>
                Download both files below. The EPUB opens in Apple Books, Kobo, and most e-reader apps. The PDF opens on any phone, tablet, or computer.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", margin: "0 0 18px" }}>
                {phase.files.map((file) => (
                  <a key={file.format} className="btn" href={file.url}>
                    {file.label}
                  </a>
                ))}
              </div>
              <p style={prose}>
                These links expire in {phase.minutes} minutes. Reload this page and you get new ones. Keep the address of this page. It works for {phase.days} days.
              </p>
              <p style={prose}>
                Trouble with a file? Write to <a href={`mailto:${EBOOK_HELP_EMAIL}`}>{EBOOK_HELP_EMAIL}</a> and include the email you used to pay.
              </p>
              <Help />
            </>
          ) : null}

          {phase.kind === "unpaid" ? (
            <>
              <h1 style={{ fontFamily: "var(--F)", fontWeight: 400, fontSize: "clamp(32px, 4vw, 48px)", margin: "0 0 16px" }}>No payment found</h1>
              <p style={prose}>
                This page did not find a finished payment, so nothing was charged. Go back to <Link href="/books/blind-spots">Blind Spots</Link> to buy the ebook. If you did pay, write to <a href={`mailto:${EBOOK_HELP_EMAIL}`}>{EBOOK_HELP_EMAIL}</a>.
              </p>
            </>
          ) : null}

          {phase.kind === "refunded" ? (
            <>
              <h1 style={{ fontFamily: "var(--F)", fontWeight: 400, fontSize: "clamp(32px, 4vw, 48px)", margin: "0 0 16px" }}>This purchase was refunded</h1>
              <p style={prose}>
                Downloads are turned off for a refunded purchase. If this is a mistake, write to <a href={`mailto:${EBOOK_HELP_EMAIL}`}>{EBOOK_HELP_EMAIL}</a>.
              </p>
            </>
          ) : null}

          {phase.kind === "expired" ? (
            <>
              <h1 style={{ fontFamily: "var(--F)", fontWeight: 400, fontSize: "clamp(32px, 4vw, 48px)", margin: "0 0 16px" }}>This page has expired</h1>
              <p style={prose}>
                The download address works for {phase.days} days after you pay. If you still need the files, write to <a href={`mailto:${EBOOK_HELP_EMAIL}`}>{EBOOK_HELP_EMAIL}</a>.
              </p>
            </>
          ) : null}

          {phase.kind === "unavailable" ? (
            <>
              <h1 style={{ fontFamily: "var(--F)", fontWeight: 400, fontSize: "clamp(32px, 4vw, 48px)", margin: "0 0 16px" }}>We could not reach Stripe</h1>
              <p style={prose}>Your payment is safe. Try again in a moment.</p>
              <button type="button" className="btn" onClick={retry}>
                Try again
              </button>
            </>
          ) : null}
        </div>
      </section>
    </Layout>
  );
}

function Help() {
  return (
    <div style={{ borderTop: "1px solid var(--line)", paddingTop: "22px", marginTop: "8px" }}>
      <p style={prose}>
        Download did not work: open your thank-you page again, or the link in your Stripe receipt, and try the other file. If it still fails, write to {EBOOK_HELP_EMAIL} with the email you used to pay and the file that failed. You can also use the <Link href="/contact">contact page</Link>.
      </p>
      <p style={prose}>Lost your page: open the link in your Stripe receipt. If you cannot find the receipt, write to us with the email you used to pay.</p>
      <p style={{ ...prose, margin: 0 }}>
        Refunds: sales are final once you download, because a book cannot be returned. If a file fails, arrives damaged, or you were charged in error, write to us within 30 days and we will fix it or refund you.
      </p>
    </div>
  );
}
