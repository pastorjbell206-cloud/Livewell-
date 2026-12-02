/**
 * The main page on this page's subject, where the site covers one subject on
 * many pages (client/src/data/topic-clusters.json): one link at the end of the
 * page's content, under the page's own next steps, so every page on anxiety,
 * suffering, the Trinity or Christian nationalism leads to the one page that
 * holds the subject together. Read from the data, never typed on a page.
 */
import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import data from "@/data/topic-clusters.json";

type Cluster = { id: string; name: string; main: string; title: string; pages: string[] };
const CLUSTERS = (data as { clusters: Cluster[] }).clusters;
const BY_PAGE = new Map(CLUSTERS.flatMap((c) => c.pages.map((p) => [p, c] as const)));

/** The cluster a page belongs to, when it is not the cluster's own main page. */
export const clusterFor = (path: string): Cluster | undefined => BY_PAGE.get(path.split(/[?#]/)[0].replace(/\/$/, "") || "/");

export default function ClusterMain() {
  const [path] = useLocation();
  const c = clusterFor(path);
  if (!c) return null;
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
