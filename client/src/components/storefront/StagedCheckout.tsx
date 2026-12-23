import { useId, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import {
  STOREFRONT_CHECKOUT_STAGED_MESSAGE,
  type StorefrontTier,
} from "@shared/storefrontCheckout";
import { firstTouchLabel } from "@/lib/firstTouch";
import { track } from "@/lib/telemetry";
import { priceLine, usd } from "@/lib/storefrontCatalog";

export interface CheckoutTarget {
  slug: string;
  title: string;
  tier: StorefrontTier;
  individual: number;
  church: number | null;
}

/** What each button buys and what it costs, on the button itself. */
export function CheckoutButtons({
  onBuy,
  individual,
  church,
}: {
  onBuy: (tier: StorefrontTier) => void;
  individual: number;
  /** The church price, or null when the title has no church license. */
  church: number | null;
}) {
  return (
    <div className="sf-actions">
      <button type="button" className="btn" onClick={() => onBuy("individual")}>
        Buy the PDF, {usd(individual)}
      </button>
      {church != null ? (
        <button type="button" className="btn btn--quiet" onClick={() => onBuy("church")}>
          Buy for your church, {usd(church)}
        </button>
      ) : null}
    </div>
  );
}

export function StagedCheckoutDialog({ target, onClose }: { target: CheckoutTarget | null; onClose: () => void }) {
  const titleId = useId();
  if (!target) return null;
  const tierName = target.tier === "church" ? "Church or team license" : "Individual PDF";
  return (
    <div className="sf-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="sf-dialog">
        <h2 id={titleId}>{STOREFRONT_CHECKOUT_STAGED_MESSAGE}</h2>
        <p>
          {target.title}. {tierName}. {priceLine(target.individual, target.church)}
        </p>
        <p>Nothing was charged. Please try again in a few minutes.</p>
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

/** One checkout for the page. Staged prices open the notice and do not call Stripe. */
export function useStagedCheckout() {
  const [target, setTarget] = useState<CheckoutTarget | null>(null);
  const pending = useRef<CheckoutTarget | null>(null);
  const checkout = trpc.storefront.createCheckout.useMutation({
    onSuccess(data) {
      if (data.sessionUrl) window.location.assign(data.sessionUrl);
    },
    onError() {
      if (pending.current) setTarget(pending.current);
    },
  });

  function buy(next: CheckoutTarget) {
    // The server reads STAGED_CHECKOUT_ENABLED. While it is not "true",
    // the mutation refuses and this notice opens. Nothing is charged.
    pending.current = next;
    track("checkout_started", { item: `${next.slug}:${next.tier}`, from: firstTouchLabel() });
    checkout.mutate(
      { slug: next.slug, tier: next.tier, from: firstTouchLabel() },
      {
        onError() {
          setTarget(next);
        },
      },
    );
  }

  return { target, buy, close: () => setTarget(null) };
}
