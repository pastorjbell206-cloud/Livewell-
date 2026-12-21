/**
 * The newest public essay, from the committed rewrites, so the card paints
 * without waiting on the network. The body of the essay is not touched here.
 */
import { Link } from "wouter";
import { ESSAY_OVERRIDES } from "@/lib/essayOverrides.generated";
import { isPublicEssay } from "@/lib/shelf";

export default function FeaturedEssay() {
  const essay = ESSAY_OVERRIDES.filter((o) => isPublicEssay(o.slug))
    .map((o) => ({ slug: o.slug, title: o.title, excerpt: o.excerpt, time: Date.parse(o.updated) }))
    .filter((e) => Number.isFinite(e.time))
    .sort((a, b) => b.time - a.time)[0];
  if (!essay) return null;
  return (
    <Link href={`/writing/${essay.slug}`} className="home-feature">
      <span className="home-feature__k">Essay</span>
      <span className="home-feature__t">{essay.title}</span>
      <span className="home-feature__l">{essay.excerpt}</span>
      <span className="home-feature__c">Read the essay</span>
    </Link>
  );
}
