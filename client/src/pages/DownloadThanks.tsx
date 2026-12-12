/**
 * /downloads/thanks: where Stripe sends a reader back after a gift given
 * with a download (DOWNLOAD_THANKS_PATH in shared/downloads.ts), or after
 * they leave the payment page without giving (?cancelled=1).
 *
 * The address names the download by its id; the file itself is the one this
 * device remembered when the reader went to give, and is handed back only if
 * it is one of this site's own downloads for that id. After a gift the
 * download starts by itself and a button for it stays on the page, through a
 * reload too (kept for the sitting). Then three plain links onward. Always
 * noindex. Nothing is read from Stripe and nothing is stored.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";

import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import InnerHead from "@/components/art/InnerHead";
import { clearPending, deliveredFor, pendingFor, rememberDelivered, type PendingDownload } from "@/lib/downloadGift";
import { ADVICE_LINE } from "@/lib/giving";
import "./support/support.css";

/**
 * What the address and this device say, read once as the page opens. `fresh`
 * is false when this sitting has already started the file (a reload): the
 * link is still offered, and nothing starts a second time.
 */
function arrival(): { pending: PendingDownload | null; cancelled: boolean; fresh: boolean } {
  if (typeof window === "undefined") return { pending: null, cancelled: false, fresh: false };
  const query = new URLSearchParams(window.location.search);
  const item = query.get("item") ?? "";
  const cancelled = query.get("cancelled") === "1";
  const pending = pendingFor(item);
  return pending ? { pending, cancelled, fresh: true } : { pending: deliveredFor(item), cancelled, fresh: false };
}

export default function DownloadThanks() {
  const [{ pending, cancelled, fresh }] = useState(arrival);
  const started = useRef(false);

  useEffect(() => {
    if (!pending || cancelled || !fresh || started.current) return;
    // Start the download once; the link below stays for a browser that holds it back.
    started.current = true;
    clearPending();
    rememberDelivered(pending);
    const a = document.createElement("a");
    a.href = pending.href;
    a.download = "";
    a.dataset.giftSkip = "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [pending, cancelled, fresh]);

  return (
    <Layout>
      <SEOMeta
        title="Your Download"
        description="Where a reader returns after giving with a download: the file, and a thank-you."
        url="https://www.livewellbyjamesbell.co/downloads/thanks"
        noindex
      />

      <InnerHead
        path="/downloads/thanks"
        title={cancelled ? "Nothing was charged" : "Thank you"}
        line={cancelled ? "You left the payment page before giving. Your download is still yours." : "Your gift helps keep this work going."}
        plate="jars"
        width="var(--w-content)"
      />

      <section className="home-sec sp-sec">
        <div className="sp-wrap">
          <div className="sp-prose">
            {pending ? (
              <p>{cancelled ? `${pending.title} is ready for you.` : `Your gift went with ${pending.title}. The download should have started by itself. If it has not, use the button.`}</p>
            ) : (
              <p>
                Your download is on the <Link href="/downloads">Downloads page</Link>, with everything else there is to print or read.
              </p>
            )}
          </div>
          {pending && (
            <p className="sp-next" style={{ margin: "var(--s-2) 0 var(--s-3)" }}>
              <a href={pending.href} download data-gift-skip="" className="btn" style={{ padding: "12px 22px" }}>
                Download {pending.title}
              </a>
            </p>
          )}
          {!cancelled && (
            <div className="sp-prose">
              <p>Stripe, the company that handled the payment, holds the record of your gift. LiveWell keeps no list of who gives.</p>
              <p>{ADVICE_LINE}</p>
            </div>
          )}
          <h2 className="eyebrow" style={{ margin: "var(--s-5) 0 var(--s-2)" }}>
            Where to next
          </h2>
          <p className="sp-next" style={{ display: "flex", flexWrap: "wrap", gap: "4px var(--s-4)", marginTop: 0 }}>
            <Link href="/downloads" className="btn--text">
              Back to Downloads
            </Link>
            <Link href="/books" className="btn--text">
              Books by James C. Bell
            </Link>
            <Link href="/subscribe" className="btn--text">
              New essays by email
            </Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}
