import { AMAZON_ASSOCIATE_DISCLOSURE, AMAZON_ASSOCIATE_TAG } from "@shared/amazonAssociate";

/** The FTC line, plus the associate tag the outbound links carry. */
export default function AmazonDisclosure() {
  return (
    <p className="sf-disclosure">
      {AMAZON_ASSOCIATE_DISCLOSURE} Links use ?tag={AMAZON_ASSOCIATE_TAG}.
    </p>
  );
}
