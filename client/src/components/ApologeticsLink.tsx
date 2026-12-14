import { CirclePlay } from "lucide-react";

// Links to the standalone player in client/public. Native anchors intentionally
// request the HTML document so that a film opens outside the app router.
const episodes: Record<string, [string, string]> = {
  "if-god-is-good-why-suffering": [
    "01",
    "Why would a good God allow this?"
  ],
  "does-god-actually-exist": [
    "02",
    "Who made God?"
  ],
  "was-jesus-just-a-good-teacher": [
    "03",
    "If Jesus is God, who hears him pray?"
  ],
  "why-would-anyone-trust-the-bible": [
    "04",
    "Can I trust a Bible with footnotes?"
  ],
  "did-the-resurrection-actually-happen": [
    "05",
    "Did the resurrection story grow over time?"
  ],
  "can-you-be-good-without-god": [
    "06",
    "Can you be good without God?"
  ],
  "is-faith-just-wishful-thinking": [
    "07",
    "Is faith just wishful thinking?"
  ],
  "are-miracles-believable": [
    "08",
    "Are miracles believable?"
  ],
  "do-i-have-to-choose-between-faith-and-science": [
    "09",
    "Has science explained God away?"
  ],
  "done-with-church-but-not-jesus": [
    "10",
    "Do hypocrites disprove Christianity?"
  ],
  "is-it-okay-to-be-angry-at-god": [
    "11",
    "Can I be angry with God?"
  ],
  "what-if-christianity-is-wrong": [
    "12",
    "What if Christianity is wrong?"
  ],
  "is-jesus-the-only-way": [
    "13",
    "Is Jesus the only way to God?"
  ],
  "is-faith-irrational": [
    "14",
    "Is faith irrational?"
  ],
  "how-can-god-be-three-and-one": [
    "15",
    "Is the Trinity a contradiction?"
  ]
};

export default function ApologeticsLink({ answer }: { answer?: string }) {
  const film = answer ? episodes[answer] : undefined;
  if (answer && !film) return null;

  return (
    <div style={{ margin: "1.2rem auto", paddingInline: "1rem", textAlign: "center" }}>
      <a
        href={film ? "/apologetics.html?film=" + film[0] : "/apologetics.html"}
        style={{ display: "inline-flex", alignItems: "center", gap: ".55rem", fontFamily: "var(--B, sans-serif)", fontSize: "1rem", lineHeight: 1.45, fontWeight: 600, color: "inherit", textDecoration: "underline", textUnderlineOffset: "4px" }}
      >
        <CirclePlay size={22} strokeWidth={1.65} style={{ flexShrink: 0 }} aria-hidden="true" />
        {film ? "Watch the film · " + film[1] : "Watch Everyday Faith · 15 illustrated films about Christianity"}
      </a>
    </div>
  );
}
