/**
 * The newest public essay, from the committed rewrites, so the card paints
 * without waiting on the network. The body of the essay is not touched here.
 */
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ESSAY_OVERRIDES } from "@/lib/essayOverrides.generated";
import { isPublicEssay } from "@/lib/shelf";

function minutesFor(words: number): number {
  return Math.max(1, Math.round(words / 230));
}

export default function FeaturedEssay() {
  const essay = ESSAY_OVERRIDES.filter((o) => isPublicEssay(o.slug))
    .map((o) => ({ slug: o.slug, title: o.title, excerpt: o.excerpt, time: Date.parse(o.updated) }))
    .filter((e) => Number.isFinite(e.time))
    .sort((a, b) => b.time - a.time)[0];
  const slug = essay?.slug ?? "";
  const [minutes, setMinutes] = useState<number | null>(null);
  useEffect(() => {
    if (!slug) return;
    let live = true;
    fetch(`/essays/${slug}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const body = typeof data?.body === "string" ? data.body : "";
        const words = body.trim().split(/\s+/).filter(Boolean).length;
        if (live && words > 40) setMinutes(minutesFor(words));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [slug]);
  if (!essay) return null;
  return (
    <Link href={`/writing/${essay.slug}`} className="home-feature">
      <span className="home-feature__k">Essay</span>
      <span className="home-feature__t">{essay.title}</span>
      <span className="home-feature__l">{essay.excerpt}</span>
      <span className="home-feature__c">{minutes ? `${minutes} min read` : "Read the essay"}</span>
    </Link>
  );
}
