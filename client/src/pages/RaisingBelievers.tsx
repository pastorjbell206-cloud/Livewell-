/** The page of an ebook that is for sale (components/EbookPage.tsx). Its chapters are the file's own. */
import EbookPage from "@/components/EbookPage";
import { SEOMeta } from "@/components/SEOMeta";
import { SITE_URL } from "@/lib/site";
import { ebookSchema } from "@/lib/ebookSchema";

const CHAPTERS = [
  "What We Mean When We Say Formation",
  "The Home Is the Primary Catechism",
  "When the Church Replaces the Parent",
  "The Questions Children Actually Ask",
  "Obedience Without Gospel",
  "Discipline, Correction, and the Shape of Grace",
  "Screens, Algorithms, and the Catechesis of Attention",
  "Marriage as the First Classroom",
  "The Teenage Years, When Formation Goes Underground",
  "Fathers, Presence, and the Weight of Blessing",
  "Single Parents, Blended Families, and the God Who Holds",
  "Grandparents and the Long Memory of Faith",
  "When They Walk Away",
];

export default function RaisingBelievers() {
  return (
    <EbookPage
      folder="raising-believers"
      path="/books/raising-believers"
      head={
        <SEOMeta
          title="Raising Believers: Christian Parenting in a Post-Christian World"
          description="A pastor on what it actually takes to form faith in children: in the home, in the church, and over the long obedience of years."
          image={`${SITE_URL}/covers/raising-believers.jpg`}
          url={`${SITE_URL}/books/raising-believers`}
          type="book"
          structuredData={ebookSchema("raising-believers")}
        />
      }
      opener="You cannot give your children a faith you do not have."
      paragraphs={[
        "Raising Believers is for parents who have done everything the church told them to do and watched it not take. James Bell argues that faith is not transmitted by programs, pledges, or the right youth group. It is formed in the home, in the slow obedience of years, by parents who are being formed themselves.",
        "He takes on screens and attention, discipline and grace, marriage as the first classroom, the teenage years when formation goes underground, and the hardest chapter of all, when they walk away. He offers no formula and no guarantee. He offers the long, costly work of raising believers in a world that is no longer doing it for you.",
      ]}
      closing="It is less a method than a long obedience."
      contents={{ title: "Thirteen chapters, from the kitchen table to the day they walk away", chapters: CHAPTERS }}
    />
  );
}
