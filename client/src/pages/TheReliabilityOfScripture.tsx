/** The page of an ebook that is for sale (components/EbookPage.tsx). Its chapters are the file's own. */
import EbookPage from "@/components/EbookPage";
import NarratedFilm from "@/components/NarratedFilm";
import { SEOMeta } from "@/components/SEOMeta";
import { SITE_URL } from "@/lib/site";
import { ebookSchema } from "@/lib/ebookSchema";

const CHAPTERS = [
  "Three Questions We Confuse for One",
  "Scribes, Scrolls, and Centuries: The Manuscript Trail",
  "The Canon Question: How We Got These Books and Not Others",
  "The Dead Sea Scrolls and What They Proved",
  "The New Testament Under Fire: Evidence, Eyewitnesses, and Early Dating",
  "What the Archaeologist's Spade Found",
  "The Hard Sayings: Living with Difficulty",
  "Dating, Authorship, and the Documentary Hypothesis",
  "What the Church Has Always Believed: A History of the Doctrine of Scripture",
  "When the Culture Says All Texts Are Suspect",
  "Reading the Bible Right: Genre, Hermeneutics, and Honest Interpretation",
  "The Internal Testimony: What Scripture Claims About Itself",
  "Why It Still Matters: Living from the Authority of Scripture",
  "Eyewitness Testimony and the Four Gospels",
  "Prophecy, Fulfillment, and the Coherence of Two Testaments",
  "The Resurrection: The Historical Core of Everything",
  "The Transmission of Meaning: Translation, Language, and Trust",
  "When Faith and Doubt Inhabit the Same Room",
  "The Bible in the Life of the Church: Two Thousand Years of Evidence",
  "What Remains After the Argument: A Word to the Persuaded and the Still-Uncertain",
  "The Septuagint, the Apocrypha, and the Boundaries of the Canon",
  "The Bible and Science: Where the Conflict Is Real and Where It Isn't",
  "Objections Answered: The Most Persistent Challenges to Biblical Reliability",
  "Practicing the Trust: Scripture as Daily Bread",
  "A Final Word: To the Skeptic Who Made It This Far",
  "The Bible's Self-Understanding Through History: From Desert to Diaspora",
  "The Parable of the Coins: An Illustration of Textual Criticism",
  "The Church Under Pressure: How Persecution Tested and Confirmed the Text",
  "What Kind of Book Is This?: The Unity of Scripture",
  "The Reader in the Story: Why This Matters for Your Life",
  "What the Scrolls in the Desert Proved",
  "When Luke Was Wrong: and Then He Wasn't",
  "The Problem of Alleged Contradictions",
  "Why Scribes Changed the Text: and What They Changed",
  "The Bible That Endured Everything",
  "What You Do with What You Now Know",
  "Letters Written Under Pressure: Paul and the Corinthians",
  "The Question Behind All the Questions",
];

export default function TheReliabilityOfScripture() {
  return (
    <EbookPage
      folder="the-reliability-of-scripture"
      path="/books/the-reliability-of-scripture"
      head={
        <SEOMeta
          title="The Reliability of Scripture: Can We Trust the Bible?"
          description="Why we can trust the Bible we have: the manuscripts, the canon, the archaeology, and the difference between what inerrancy claims and what its critics attack."
          image={`${SITE_URL}/covers/the-reliability-of-scripture.jpg`}
          url={`${SITE_URL}/books/the-reliability-of-scripture`}
          type="book"
          structuredData={ebookSchema("the-reliability-of-scripture")}
        />
      }
      film={<NarratedFilm page="/books/the-reliability-of-scripture" band="warm" />}
      opener="When someone leaves the church over the Bible, it is rarely because the evidence was overwhelming. More often it is because the silence in the room was."
      paragraphs={[
        "Too many believers were handed a Bible and told it was true, but never shown the case. So when the hard questions came, about manuscripts, contradictions, the canon, and the difference between what inerrancy claims and what its critics attack, the room went quiet, and people walked away from the silence rather than the evidence. James Bell refuses that silence.",
        "This is a walk through the manuscript rooms, the archaeology, and the history of the canon, written for the believer with real questions and the skeptic who suspects the Bible can't survive an honest examination. A faith that was never shown its own evidence tends to collapse the first time it is pressed. A faith that has looked at the evidence can at least stand there and answer.",
      ]}
      closing="It doesn't ask you to stop asking. It asks you to ask harder."
      contents={{ title: "Thirty-eight chapters, from the first scribes to the reader's own table", chapters: CHAPTERS }}
    />
  );
}
