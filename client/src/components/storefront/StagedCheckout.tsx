import { useId, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import {
  STOREFRONT_CHECKOUT_STAGED_MESSAGE,
  storefrontCheckoutDecision,
  type StorefrontTier,
} from "@shared/storefrontCheckout";
import { priceLine } from "@/lib/storefrontCatalog";

export interface CheckoutTarget {
  slug: string;
  title: string;
  tier: StorefrontTier;
  individual: number;
  church: number;
}

export function CheckoutButtons({ onBuy }: { onBuy: (tier: StorefrontTier) => void }) {
  return (
    <div className="sf-actions">
      <button type="button" className="btn" onClick={() => onBuy("individual")}>
        Individual PDF
      </button>
      <button type="button" className="btn btn--quiet" onClick={() => onBuy("church")}>
        Church license
      </button>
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
        <p>Nothing is charged. Live checkout turns on when these prices are approved and Stripe price IDs are in place.</p>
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
    const decision = storefrontCheckoutDecision(next.slug, next.tier);
    if (!decision.ok) {
      setTarget(next);
      return;
    }
    pending.current = next;
    checkout.mutate({ slug: next.slug, tier: next.tier });
  }

  return { target, buy, close: () => setTarget(null) };
}
