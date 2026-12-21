/**
 * The five-item header James approved for the design preview: Explore, Bible,
 * Essays, Books & Guides, About, plus search and Subscribe. Every address is
 * a page the site already has. The catalogue's seven doors stay in
 * lib/siteCatalog.ts for the door pages; this file is only the bar, the
 * phone drawer and the footer's four columns.
 */

export interface NavLink {
  name: string;
  href: string;
  line: string;
}

export interface NavColumn {
  title: string;
  links: NavLink[];
}

export const EXPLORE_COLUMNS: NavColumn[] = [
  {
    title: "Bible & Theology",
    links: [
      { name: "Read the Study Bible", href: "/study/bible", line: "Notes on every chapter." },
      { name: "Church history", href: "/theology/history", line: "From the apostles to now." },
      { name: "What we believe", href: "/study/bible/doctrines", line: "The faith, stated plainly." },
      { name: "The Academy", href: "/academy", line: "Five levels, one road." },
      { name: "Bible films", href: "/study/films", line: "The story, told in pictures." },
      { name: "How to study", href: "/study/how-to-study", line: "A way through any passage." },
    ],
  },
  {
    title: "Everyday Life & Family",
    links: [
      { name: "Family", href: "/family", line: "Faith at the table." },
      { name: "Tonight's devotion", href: "/family/tonight", line: "One reading for tonight." },
      { name: "Hard questions", href: "/topics", line: "Asked straight, answered honestly." },
      { name: "Wisdom", href: "/wisdom", line: "Scripture for an ordinary week." },
      { name: "How-tos", href: "/how-tos", line: "One practical guide at a time." },
      { name: "Find Help", href: "/help", line: "When the week is too heavy." },
    ],
  },
  {
    title: "Start Here / Pathways",
    links: [
      { name: "Start here", href: "/start", line: "A road for where you are." },
      { name: "New to faith", href: "/tracks/new-to-this", line: "First steps, about ten minutes." },
      { name: "For skeptics", href: "/skeptics", line: "Weigh the case yourself." },
      { name: "For pastors", href: "/help/pastors", line: "When the work has worn you thin." },
      { name: "Explore everything", href: "/explore", line: "The whole library, one page." },
      { name: "Subscribe", href: "/subscribe", line: "New essays by email." },
    ],
  },
];

export const BOOKS_LINKS: NavLink[] = [
  { name: "Books", href: "/books", line: "The three books on the shelf." },
  { name: "Study Guides", href: "/studyguides", line: "A guide for a group or a week." },
  { name: "Book Reviews", href: "/books/reviews", line: "A fair reading of other books." },
];

export const ABOUT_LINKS: NavLink[] = [
  { name: "About", href: "/about", line: "Who writes LiveWell." },
  { name: "Speaking", href: "/speaking", line: "Invite James to your room." },
  { name: "Contact", href: "/contact", line: "Write to him directly." },
];

export type PrimaryId = "explore" | "bible" | "essays" | "books" | "about";

const under = (path: string, prefixes: string[]) => prefixes.some((x) => path === x || path.startsWith(`${x}/`));

/** Which of the five items holds the page in view. */
export function primaryCurrent(path: string): PrimaryId | null {
  const p = path.split(/[?#]/)[0];
  if (under(p, ["/writing"])) return "essays";
  if (under(p, ["/books", "/studyguides", "/downloads"])) return "books";
  if (under(p, ["/about", "/speaking", "/contact", "/connect", "/subscribe", "/support"])) return "about";
  if (under(p, ["/study"])) return "bible";
  if (
    under(p, [
      "/explore",
      "/theology",
      "/topics",
      "/answers",
      "/questions",
      "/skeptics",
      "/family",
      "/wisdom",
      "/how-tos",
      "/life",
      "/help",
      "/start",
      "/academy",
      "/tracks",
      "/tools",
      "/plans",
      "/resources",
    ])
  )
    return "explore";
  return null;
}

export interface FootLink {
  name: string;
  href: string;
}

export interface FootColumn {
  title: string;
  links: FootLink[];
}

/** Four columns. Support sits directly after Subscribe when giving is open. */
export function footerColumns(support: FootLink | null): FootColumn[] {
  const livewell: FootLink[] = [
    { name: "About James", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Subscribe", href: "/subscribe" },
    ...(support ? [support] : []),
    { name: "My Library", href: "/my-library" },
  ];
  return [
    {
      title: "Read & Study",
      links: [
        { name: "Read the Study Bible", href: "/study/bible" },
        { name: "Essays", href: "/writing" },
        { name: "Church history", href: "/theology/history" },
        { name: "Family", href: "/family" },
        { name: "Tonight's devotion", href: "/family/tonight" },
        { name: "Hard questions", href: "/topics" },
        { name: "Find Help", href: "/help" },
      ],
    },
    {
      title: "Publishing",
      links: [
        { name: "Books", href: "/books" },
        { name: "Study guides", href: "/studyguides" },
        { name: "Book reviews", href: "/books/reviews" },
        { name: "Speaking", href: "/speaking" },
        { name: "Downloads", href: "/downloads" },
      ],
    },
    {
      title: "Start Here",
      links: [
        { name: "The starting road", href: "/start" },
        { name: "New to faith", href: "/tracks/new-to-this" },
        { name: "For skeptics", href: "/skeptics" },
        { name: "The Academy", href: "/academy" },
        { name: "Explore", href: "/explore" },
      ],
    },
    { title: "LiveWell", links: livewell },
  ];
}
