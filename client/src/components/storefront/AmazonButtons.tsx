import { track } from "@/lib/telemetry";

interface Props {
  slug: string;
  title: string;
  paperbackUrl: string | null;
  kindleUrl: string | null;
  tone?: "dark" | "light";
}

/** One button for each edition Amazon sells. An edition with no link has no button. */
export default function AmazonButtons({ slug, title, paperbackUrl, kindleUrl, tone = "light" }: Props) {
  const editions = [["Paperback", paperbackUrl], ["Kindle", kindleUrl]].filter(
    (e): e is [string, string] => Boolean(e[1]),
  );
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
      {editions.map(([name, href]) => (
        <a
          key={name}
          className={tone === "dark" ? "btn btn--on-dark" : "btn"}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("book_cta_click", { book: slug, destination: "amazon", edition: name.toLowerCase() })}
        >
          <span className="sr-only">{title}, </span>
          {name} on Amazon
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </div>
  );
}
