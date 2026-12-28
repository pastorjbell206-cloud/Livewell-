/** The page of an ebook that is for sale (components/EbookPage.tsx). Its chapters are the file's own. */
import EbookPage from "@/components/EbookPage";
import { SEOMeta } from "@/components/SEOMeta";
import { SITE_URL } from "@/lib/site";
import { ebookSchema } from "@/lib/ebookSchema";

const CHAPTERS = [
  "What Critical Race Theory Actually Says",
  "What the Bible Actually Says About Race, Ethnicity, and the Image of God",
  "The American Church's Racial History",
  "Martin Luther King's Theology",
  "Is Systemic Racism Real?",
  "Where CRT Gets It Right",
  "Where CRT Gets It Wrong",
  "White Evangelicalism's Blind Spot",
  "Black Church Theology",
  "Racial Reconciliation Is Not Enough",
  "Raising Children to See Race Biblically",
  "Building a Church That Does Justice and Loves Mercy",
];

export default function IsCriticalRaceTheoryBiblical() {
  return (
    <EbookPage
      folder="critical-race-theory-biblical"
      path="/books/critical-race-theory-biblical"
      head={
        <SEOMeta
          title="Is Critical Race Theory Biblical? A Book by James Bell"
          description="Race, justice, and what the church actually owes the world, in a Scripture-first reckoning that refuses both wholesale adoption and reflexive dismissal."
          image={`${SITE_URL}/covers/critical-race-theory-biblical.jpg`}
          url={`${SITE_URL}/books/critical-race-theory-biblical`}
          type="book"
          structuredData={ebookSchema("critical-race-theory-biblical")}
        />
      }
      opener="The church did not have a race problem because CRT arrived. CRT simply exposed it."
      paragraphs={[
        "When critical race theory reached the church, one side saw a Marxist assault on the gospel and mobilized against it. The other adopted it wholesale and asked the church to confess and dismantle itself. Each had a real reason. The first was guarding the sufficiency of Scripture against a framework that seemed built to replace it; the second had watched the church stay quiet about racial injustice for generations and could not bear one more year of the silence. But both reactions were also a kind of panic, and panic does not read carefully. James Bell refuses both. He offers neither a defense of CRT nor a dismissal of it, but a careful account of what its architects actually claimed and where Scripture both meets and exceeds them.",
        "The book asks what the Bible actually teaches about race, ethnicity, justice, and the image of God, and how a church built on the gospel of reconciliation became the institution that defended slavery and maintained segregation. It argues the Bible's vision of justice is more searching than CRT, not less.",
      ]}
      closing="Read what was actually claimed. Then let Scripture, which asks more of us than any theory does, have the last word."
      contents={{ title: "Twelve chapters, from what the theory says to what the church owes", chapters: CHAPTERS }}
    />
  );
}
