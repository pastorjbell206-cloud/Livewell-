/** The page of an ebook that is for sale (components/EbookPage.tsx). Its chapters are the file's own. */
import EbookPage from "@/components/EbookPage";
import { SEOMeta } from "@/components/SEOMeta";
import { SITE_URL } from "@/lib/site";
import { ebookSchema } from "@/lib/ebookSchema";

const CHAPTERS = [
  "Male and Female He Created Them",
  "What Is Gender Dysphoria?",
  "The Body Matters",
  "Eunuchs in the Bible",
  "The Gender Ideology Debate",
  "Children, Puberty Blockers, and the Church's Responsibility",
  "Pronouns, Bathrooms, and the Daily Questions",
  "How the Church Has Harmed Transgender People",
  "Intersex Conditions and the Binary Question",
  "Transgender People in Your Church",
  "What to Say When Someone You Love Says They're Transgender",
  "A Church That Holds the Truth and Weeps with Those Who Weep",
];

export default function BibleAndTransgenderIdentity() {
  return (
    <EbookPage
      folder="bible-and-transgender-identity"
      path="/books/bible-and-transgender-identity"
      head={
        <SEOMeta
          title="What Does the Bible Say About Transgender Identity?"
          description="Gender, the body, and the church's Christ-centered response, in a pastoral reading where clarity and compassion occupy the same room."
          image={`${SITE_URL}/covers/bible-and-transgender-identity.jpg`}
          url={`${SITE_URL}/books/bible-and-transgender-identity`}
          type="book"
          structuredData={ebookSchema("bible-and-transgender-identity")}
        />
      }
      opener="The church should be the safest place for the most confused person. We have not been."
      paragraphs={[
        "Gender identity became a dominant cultural question while the church was asleep, and it woke up already behind and already polarized, forced to choose between two failures. Some churches went to dismissal, turning people's deepest confusion into punchlines. Others went to capitulation, refusing to do theology in case theology caused discomfort. Both leave the teenager, the young adult in real distress, and the torn parent with nowhere safe to turn.",
        "James Bell takes the questions the church was never prepared to answer, about gender, the body, and what we owe people made in God's image, and works through them with both biblical clarity and pastoral care. He treats the searching person as a person, not a position to defend or surrender.",
      ]}
      closing="Clarity and compassion can occupy the same room. This book builds that room."
      contents={{ title: "Twelve chapters, from Genesis to the front door of your church", chapters: CHAPTERS }}
    />
  );
}
