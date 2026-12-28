/**
 * Buying an ebook on its own page: the same price, checkout and refund line
 * the card on /books has. A folder with no price on the shelf shows the way
 * to the books page instead, never a dead button.
 */
import { Link } from "wouter";
import { CheckoutButtons, StagedCheckoutDialog, useStagedCheckout } from "@/components/storefront/StagedCheckout";
import { booksShelfOffer } from "@/lib/booksShelfPricing";
import { REFUND_HREF, REFUND_LINE } from "@/lib/refunds";
import { SHELF_ITEMS } from "@/lib/shelfItems";
import "@/components/storefront/storefront.css";

export default function BuyBook({ folder }: { folder: string }) {
  const checkout = useStagedCheckout();
  const item = SHELF_ITEMS.find((i) => i.folder === folder);
  const offer = booksShelfOffer(folder);
  if (!item || !offer) return <Link href="/books" className="btn">See the books</Link>;
  return (
    <div className="buy-book">
      <CheckoutButtons
        individual={offer.individual}
        church={offer.church}
        onBuy={(tier) => checkout.buy({ slug: offer.slug, title: item.title, tier, individual: offer.individual, church: offer.church })}
      />
      <p className="buy-book__note">
        {item.pages ? `${item.pages} pages. ` : ""}A PDF you download as soon as you pay. {REFUND_LINE} <Link href={REFUND_HREF}>Refund policy</Link>
      </p>
      <StagedCheckoutDialog target={checkout.target} onClose={checkout.close} />
    </div>
  );
}
