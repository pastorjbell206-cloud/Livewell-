/**
 * Brand positioning constants. Per James's brief (refined 2026-05-28):
 *
 * The both/and: "After Christendom" essays AND deep theology applied to
 * everyday life — marriage, money, parenting, manhood, womanhood. The
 * scholarly-prophetic tone (Brueggemann, Keller, Bonhoeffer anchors) is
 * preserved across BOTH the political-theological pieces and the
 * personal-formation pieces. Practical, never glib.
 *
 * These strings appear on the homepage, in meta descriptions, and in
 * social-share unfurls. Change them here once.
 */

export const PRIMARY_HEADLINE =
  "Theology that carries the weight of everyday life.";

export const PRIMARY_KICKER = "New essays weekly";

export const PRIMARY_SUBHEAD =
  "After Christendom essays on theology, politics, and the American church — and the everyday weight of marriage, money, parenting, manhood, womanhood, doubt, and pastoring. From a pastor and essayist tracing the collapse of cultural Christianity, the rise of Christian nationalism, and the long work of forming people who can carry weight.";

// Shortened two-sentence hero subhead (variant A). Same claims as the long
// version above, compressed. The long version is kept for variant B.
export const PRIMARY_SUBHEAD_SHORT =
  "For believers trying to follow Jesus in a culture that no longer shares Christian assumptions. Essays on theology, culture, family, and the American church, helping readers reconstruct a deeper historical faith and learn to live well in post-Christian America.";

export const META_DESCRIPTION =
  "Know what you believe and why: a free Study Bible with notes on every chapter, church history, family devotions, and honest answers to hard questions.";

/*
 * The home page hero. James chose the two paragraphs below on 2026-10-14
 * (replacing the earlier lines drawn from /about), and on 2026-11-27 the
 * headline "Know what you believe. Understand why. Learn to live it well."
 * in place of "Learning to follow Jesus, and live well, in post-Christian
 * America" ("change the whole post-Christian America thing"). The facts in HOME_WHO are
 * the confirmed biography. scripts/prerender-heads.mjs paints the same strings
 * into the static HTML for "/", so keep each one a plain double-quoted string
 * on one line. (The headline's hyphen is a plain one: Cormorant has no glyph
 * for U+2011 and drew a heavy fallback dash. `.home-hero__title a` in
 * index.css keeps "post-Christian" on one line instead.)
 */
export const HOME_HEADLINE =
  "Know what you believe. Understand why. Learn to live it well.";

/** The front page's first screen: one line, then one sentence. */
export const HOME_ORIENT_TITLE = "Know what you believe and why.";
export const HOME_ORIENT_LINE = "Scripture, history, and a faith that can carry Tuesday.";
export const HOME_LETTER_LINE = "Weekly biblical and cultural clarity, straight to your inbox. No spam, no hype.";

/**
 * Why the site exists: the pull quote at the top of /about. Rewritten on
 * 2026-12-02 at James's request ("i want you to write a new one") from his own
 * statement of LiveWell's purpose (2026-12-01: the many voices, churches and
 * belief systems; where our beliefs came from, the creeds, history and
 * denominations; how to live it; "That's where this name came from"),
 * replacing the 2026-10-14 paragraph about a culture that "no longer shares
 * your assumptions".
 */
export const HOME_WHY =
  "With so many voices, churches and belief systems out there, it's hard to know what you believe, where to start, or which books to read. It's just as hard to understand why. Where did these beliefs come from? What do the creeds say? Why are there so many denominations? And then you still have to live it, at home and at work, on an ordinary Tuesday. I wanted one place that helps with all of it: know what you believe, understand why, and learn to live it well. That's where the name came from.";

/**
 * The need, the one sentence before the headline on the home page: the welcome
 * film's opening two lines, word for word (film/livewell-welcome-2/script.json,
 * approved by James on 2026-12-01), so the hero names the need first and says
 * nothing James has not heard. Until 2026-12-02 this was the last sentence of
 * HOME_WHY. (siteNav.test.tsx holds it to the film.) scripts/prerender-heads.mjs
 * reads this too.
 */
export const HOME_LINE =
  "So many voices tell you what to believe. So many churches. So many belief systems. So many books. Where do you start?";

/** The word in the headline that links to the page explaining it, and that page: what Christians believe. */
export const HOME_LINKED_WORD = "believe";
export const HOME_LINKED_HREF = "/study/bible/doctrines";

/** Who is writing. */
export const HOME_WHO =
  "I'm James Bell, a pastor. I write for anyone who wants a faith deep enough to handle real questions.";

/** James's portrait, the same photograph /about and the author card use. */
export const PORTRAIT_URL =
  "/images/james-bell-portrait.jpg";

export const NEWSLETTER_PITCH_PASTORAL = {
  title: "The Pastor's Letter, Tuesday mornings",
  description:
    "For pastors. Each letter has an essay, a sermon-prep idea, and a resource, written by a pastor in the middle of the same work.",
};

export const NEWSLETTER_PITCH_SKEPTIC = {
  title: "The Skeptic's Track: start here",
  description:
    "Seven essays sent over four weeks, the ones I'd hand a skeptical friend first. Nobody will push you for a decision.",
};
