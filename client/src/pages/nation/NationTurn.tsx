/**
 * Previous and next through Christ and the Nation, in the order the hub lists
 * its pages (data/nation-pages.json, which the hub and the prerender also read).
 */
import TurnNav, { type Turn } from "@/components/TurnNav";
import PAGES from "@/data/nation-pages.json";

export default function NationTurn({ path }: { path: string }) {
  const i = PAGES.findIndex((p) => p.href === path);
  if (i < 0) return null;
  const turn = (n: number): Turn | null => (PAGES[n] ? { href: PAGES[n].href, title: PAGES[n].title } : null);
  return (
    <section style={{ background: "var(--bone)", padding: "var(--s-5) var(--s-4)" }}>
      <div style={{ maxWidth: "var(--w-default)", margin: "0 auto" }}>
        <TurnNav prev={turn(i - 1)} next={turn(i + 1)} label="Previous and next in Christ and the nation" />
      </div>
    </section>
  );
}
