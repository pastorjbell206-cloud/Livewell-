/**
 * /store/thanks: where Stripe sends a buyer after paying. The page asks the
 * server whether the session is paid (/api/download?check=1) and then offers
 * both files, each served by /api/download with the same session id. Nothing
 * about the buyer is kept on the page. The address works again later, so a
 * buyer can come back for a file.
 */
import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { Download } from "lucide-react";
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import PageHead from "@/components/art/PageHead";
import { STORE_PATH } from "@shared/store";
import "@/components/store/store.css";

type Check = { state: "checking" } | { state: "paid"; title: string; formats: string[] } | { state: "unpaid" } | { state: "failed" };

export default function StoreThanks() {
  const search = useSearch();
  const sessionId = new URLSearchParams(search).get("session_id") || "";
  const validId = /^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId);
  const [result, setResult] = useState<{ key: string; check: Check } | null>(null);
  const [nonce, setNonce] = useState(0);
  const key = `${sessionId}#${nonce}`;
  // No session id: nothing to ask Stripe. Otherwise "checking" until this attempt's answer arrives.
  const check: Check = !validId ? { state: "unpaid" } : result && result.key === key ? result.check : { state: "checking" };
  const setCheck = (c: Check) => setResult({ key, check: c });

  useEffect(() => {
    if (!validId) return;
    let live = true;
    fetch(`/api/download?check=1&session_id=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!live) return;
        if (d?.paid && d?.title) setCheck({ state: "paid", title: d.title, formats: Array.isArray(d.formats) ? d.formats : ["pdf"] });
        else if (d?.ok === false) setCheck({ state: "failed" });
        else setCheck({ state: "unpaid" });
      })
      .catch(() => live && setCheck({ state: "failed" }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setCheck closes over this attempt's key
  }, [key, validId]);

  const href = (format: string) => `/api/download?session_id=${encodeURIComponent(sessionId)}&format=${format}`;

  return (
    <Layout>
      <SEOMeta title="Thank you | LiveWell" description="Your ebook is ready to download." noindex />
      <PageHead door="Store" doorHref={STORE_PATH} title="Thank you" line="Your book is ready." />
      <section className="home-sec home-sec--warm">
        <div className="home-wrap">
          <div className="store-thanks" aria-live="polite">
            {check.state === "checking" && <p>Checking your payment with Stripe.</p>}
            {check.state === "paid" && (
              <>
                <h2>{check.title}</h2>
                <p>Download both files now. The EPUB is for an e-reader or a phone; the PDF opens anywhere.</p>
                <div className="ebook-actions">
                  {check.formats.includes("pdf") && (
                    <a className="btn" href={href("pdf")} download>
                      <Download size={18} strokeWidth={1.75} aria-hidden="true" />
                      <span>Download the PDF</span>
                    </a>
                  )}
                  {check.formats.includes("epub") && (
                    <a className="btn btn--quiet" href={href("epub")} download>
                      <Download size={18} strokeWidth={1.75} aria-hidden="true" />
                      <span>Download the EPUB</span>
                    </a>
                  )}
                </div>
                <p className="store-thanks__note">
                  Keep this page's address to download again later. Questions? Write through the <Link href="/contact">Contact page</Link>.
                </p>
              </>
            )}
            {check.state === "unpaid" && (
              <>
                <h2>No payment found</h2>
                <p>
                  This page did not find a finished payment, so nothing was charged. Go back to the <Link href={STORE_PATH}>store</Link> to buy a book. If you did pay, write through the <Link href="/contact">Contact page</Link>.
                </p>
              </>
            )}
            {check.state === "failed" && (
              <>
                <h2>We could not reach Stripe</h2>
                <p>Your payment is safe. Try again in a moment.</p>
                <button type="button" className="btn" onClick={() => setNonce((n) => n + 1)}>
                  Try again
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
