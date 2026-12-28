/** The page of an ebook that is for sale (components/EbookPage.tsx). Its chapters are the file's own. */
import EbookPage from "@/components/EbookPage";
import { SEOMeta } from "@/components/SEOMeta";
import { SITE_URL } from "@/lib/site";
import { ebookSchema } from "@/lib/ebookSchema";

const CHAPTERS = [
  "What the Bible Actually Says About Homosexuality",
  "Sodom and Gomorrah",
  "Leviticus 18 and 20",
  "Romans 1:26-27 Explained",
  "Arsenokoitai",
  "The Affirming Theology Case",
  "The Traditional Theology Case",
  "The Church's Catastrophic Failure",
  "Can You Be Gay and Christian?",
  "Same-Sex Marriage and the Law",
  "What to Say When Someone You Love Comes Out",
  "Building a Church That Tells the Truth and Loves Like Jesus",
];

export default function BibleAndHomosexuality() {
  return (
    <EbookPage
      folder="bible-and-homosexuality"
      path="/books/bible-and-homosexuality"
      head={
        <SEOMeta
          title="What Does the Bible Really Say About Homosexuality?"
          description="Scripture, same-sex relationships, and the church's Christ-centered response, in a pastoral reading that refuses the false choice between truth and love."
          image={`${SITE_URL}/covers/bible-and-homosexuality.jpg`}
          url={`${SITE_URL}/books/bible-and-homosexuality`}
          type="book"
          structuredData={ebookSchema("bible-and-homosexuality")}
        />
      }
      opener="People are not issues. They are image-bearers."
      paragraphs={[
        "One side quotes verses like weapons until conviction curdles into cruelty. The other abandons the text entirely and calls capitulation compassion. Both betray the gospel, and the person at the center of the question is the one who pays. James Bell refuses the false choice between truth and love.",
        "This book works carefully through the relevant passages, the history of their interpretation, and the strongest case on every side before it draws a conclusion. It is written for the believer wrestling honestly, the family torn between love and conviction, and the pastor who wants to be both faithful and kind in the same sentence.",
      ]}
      closing="The person at the center of this question deserves the whole truth and the whole welcome, and the church has to learn to offer both at once."
      contents={{ title: "Twelve chapters: the passages, the arguments, and the people", chapters: CHAPTERS }}
    />
  );
}
