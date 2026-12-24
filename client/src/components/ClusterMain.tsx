/**
 * The main page on this page's subject, where the site covers one subject on
 * many pages (client/src/data/topic-clusters.json): one link at the end of the
 * page's content, under the page's own next steps, so every page on anxiety,
 * suffering, the Trinity or Christian nationalism leads to the one page that
 * holds the subject together. Read from the data, never typed on a page.
 */
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import data from "@/data/topic-clusters.json";
import { pageIsReady } from "@/lib/prerender-hold";

type Cluster = { id: string; name: string; main: string; title: string; pages: string[] };
const CLUSTERS = (data as { clusters: Cluster[] }).clusters;
const BY_PAGE = new Map(CLUSTERS.flatMap((c) => c.pages.map((p) => [p, c] as const)));

/** The cluster a page belongs to, when it is not the cluster's own main page. */
export const clusterFor = (path: string): Cluster | undefined => BY_PAGE.get(path.split(/[?#]/)[0].replace(/\/$/, "") || "/");

/**
 * True once the page above has its heading and its main content (the same
 * test the held prerendered text waits for) and has stopped growing for a
 * moment. Drawn earlier, at the foot of a page still filling in, the link
 * was pushed down the screen (a layout shift of 0.6 on /pathways/anxiety).
 * Added once the page is still, it moves nothing but the footer, which
 * starts below the screen.
 */
const STILL_MS = 600;
function usePageSettled(path: string, on: boolean): boolean {
  const [settledPath, setSettledPath] = useState<string | null>(null);
  useEffect(() => {
    if (!on) return;
    const main = document.getElementById("main");
    if (!main) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = () => {
      clearTimeout(timer);
      if (pageIsReady(main)) timer = setTimeout(() => setSettledPath(path), STILL_MS);
    };
    const changes = new MutationObserver(wait);
    changes.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-lw-loading"] });
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(wait);
    sizes?.observe(main);
    wait();
    return () => {
      clearTimeout(timer);
      changes.disconnect();
      sizes?.disconnect();
    };
  }, [path, on]);
  return on && settledPath === path;
}

export default function ClusterMain() {
  const [path] = useLocation();
  const c = clusterFor(path);
  const settled = usePageSettled(path, Boolean(c));
  if (!c || !settled) return null;
  return (
    <div style={{ background: "var(--bone)", padding: "0 var(--gutter) var(--s-5)" }}>
      <p className="lw-next" data-cluster={c.id}>
        <span className="lw-next__label">The main page on {c.name}</span>
        <span className="lw-next__body">
          <Link href={c.main} className="lw-next__link">
            {c.title}
            <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} />
          </Link>
        </span>
      </p>
    </div>
  );
}
