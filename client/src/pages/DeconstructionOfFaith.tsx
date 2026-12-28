/** The page of an ebook that is for sale (components/EbookPage.tsx). Its chapters are the file's own. */
import EbookPage from "@/components/EbookPage";
import { SEOMeta } from "@/components/SEOMeta";
import { SITE_URL } from "@/lib/site";
import { ebookSchema } from "@/lib/ebookSchema";

const CHAPTERS = [
  "What Deconstruction Actually Is",
  "What They Are Really Leaving",
  "Why the Church Keeps Missing It",
  "The Bible the Critics Found",
  "The Jesus Who Was Buried Under the Brand",
  "The History the Youth Group Did Not Teach",
  "The Path Through",
  "What the Church Owes the Deconstructors",
  "The Sociology of Loss",
  "Science, Creation, and the False Choice",
  "The Problem of Hell Revisited",
  "Sexuality, the Body, and the Scriptural Imagination",
  "The Spiritual Abuse Reckoning",
  "Doubt as Devotion",
  "Reconstruction",
  "The Church We Could Still Become",
  "Parents of Deconstructors",
  "Pastors in the Aftermath",
];

export default function DeconstructionOfFaith() {
  return (
    <EbookPage
      folder="deconstruction-of-faith"
      path="/books/deconstruction-of-faith"
      head={
        <SEOMeta
          title="The Deconstruction of Faith: Why People Leave the Church"
          description="An honest reckoning with why people are leaving the church, what the church owes them, and where faith goes from here."
          image={`${SITE_URL}/covers/deconstruction-of-faith.jpg`}
          url={`${SITE_URL}/books/deconstruction-of-faith`}
          type="book"
          structuredData={ebookSchema("deconstruction-of-faith")}
        />
      }
      opener="They are not losing their faith over an argument. They are losing it over a betrayal."
      paragraphs={[
        "Across the country, people who once filled the pews are walking out, and the church keeps misreading why. The Deconstruction of Faith is an honest reckoning with what the church has lost, what it owes the people who left, and where faith goes from here. James Bell refuses both the defensive crouch and the easy surrender.",
        "He names the wounds without excusing them: purity culture, political captivity, spiritual abuse, the prosperity gospel, the Jesus who got edited out. He also takes the critics' best case seriously enough to answer it. The book doesn't call deconstruction a phase, or a sin, or a trophy. It tells the truth, and then shows the way through.",
      ]}
      closing="Deconstruction is not the end of the story, and this book is about what it would take to tell the rest of it honestly."
      contents={{ title: "Eighteen chapters, from the exodus to reconstruction", chapters: CHAPTERS }}
    />
  );
}
