/**
 * The signup on /study/bible/guides/whole-story-2027 (spec G4).
 *
 * The heading and the line are the section 4.4 copy for this page. The
 * file link uses the plan's existing title. One field, posted by
 * SubstackSignupForm. The link carries data-gift-skip so the suggested-gift
 * sheet does not open over this box: one ask on the page, and the file
 * still loads with no email.
 *
 * Swap this for HubSignup when that component exists.
 */
import plans from "@/data/bible-reading-plans.json";
import { SubstackSignupForm } from "@/components/SubstackSignupForm";

const plan = plans.plans.find((p) => p.id === "bible-in-a-year");
if (!plan) throw new Error("bible-in-a-year is missing from bible-reading-plans.json");

export const BIBLE_YEAR_PLAN_TITLE = plan.title;
export const BIBLE_YEAR_PLAN_PDF = "/downloads/reading-plans/bible-in-a-year-letter.pdf";
export const BIBLE_YEAR_SIGNUP_SOURCE = "bible-year.bible";

export function BibleYearSignup({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <section className="sy-band sy-band--warm sy-signup no-print" aria-labelledby="bible-year-signup">
      <div className="sy-wrap">
        <Heading id="bible-year-signup" className="sy-h2">
          Print the plan. Read it your own way.
        </Heading>
        <p className="sy-intro">
          The plan is free to print and needs no email. Essays come separately, by email, if you want them.
        </p>
        <p className="sy-signup__file">
          <a className="sy-link" href={BIBLE_YEAR_PLAN_PDF} data-gift-skip="" aria-label={`${BIBLE_YEAR_PLAN_TITLE} PDF`}>
            {BIBLE_YEAR_PLAN_TITLE}
          </a>
        </p>
        <SubstackSignupForm source={BIBLE_YEAR_SIGNUP_SOURCE} />
        <p className="ss-note">Substack will email you a link to confirm.</p>
      </div>
    </section>
  );
}
