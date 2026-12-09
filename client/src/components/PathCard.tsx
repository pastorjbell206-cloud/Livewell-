/**
 * "Your path": the road picked on /start and how far along it this device is
 * (lib/myPath), on the black stage with a gold ring and one button. Shown on
 * Home and in My Library, read from the device as the page is drawn, so the
 * static homepage never carries it; with nothing picked it shows nothing (Home) or
 * an invitation to /start (My Library).
 */
import { useState } from "react";
import { Link } from "wouter";
import ProgressRing from "@/components/ProgressRing";
import { myPath, type MyPath } from "@/lib/myPath";

export default function PathCard({ invite = false }: { invite?: boolean }) {
  // Read once, on the device (the page is drawn in the browser; the static homepage never carries this card).
  const [path] = useState<MyPath | null>(() => (typeof window === "undefined" ? null : myPath()));
  if (!path) {
    if (!invite) return null;
    return (
      <section className="lw-path" aria-labelledby="lw-path-title">
        <div className="lw-path__body">
          <h2 id="lw-path-title" className="lw-path__title">
            Your path
          </h2>
          <p className="lw-path__count">Pick the road that sounds like you, and your place on it shows here.</p>
          <Link href="/start" className="btn lw-path__go">
            Start here
          </Link>
        </div>
      </section>
    );
  }
  const unit = path.unit === "session" ? "sessions" : "steps";
  return (
    <section className="lw-path" aria-labelledby="lw-path-title" data-testid="path-card">
      <ProgressRing done={path.done} total={path.total} size={84} label={`${path.done} of ${path.total} ${unit} done`} />
      <div className="lw-path__body">
        <p className="lw-path__kicker">Your path</p>
        <h2 id="lw-path-title" className="lw-path__title">
          <Link href={path.href}>{path.title}</Link>
        </h2>
        <p className="lw-path__count">
          {path.done === path.total ? `All ${path.total} ${unit} done` : `${path.done} of ${path.total} ${unit} done`}
        </p>
        {path.next && (
          <Link href={path.next.href} className="btn lw-path__go">
            {path.next.label}
          </Link>
        )}
      </div>
    </section>
  );
}
