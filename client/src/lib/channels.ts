/**
 * Where James publishes, outside this site.
 *
 * One source of truth. The Facebook URL was previously hardcoded in three
 * separate files (SEOMeta's Person schema, AuthorProfile, About), which is how
 * a moved account ends up half-updated. Everything external now points here.
 *
 * ADDING A CHANNEL: fill in the url and set `live: true`. A channel with
 * `live: false` renders nowhere — it is a placeholder for a platform James has
 * mentioned but not yet given a link for. Never guess a URL: a wrong link to a
 * real person's account is worse than no link.
 */
export interface Channel {
  id: string;
  /** What the reader sees. */
  label: string;
  /** One line: what they get by following here. */
  blurb: string;
  url: string;
  /** false → not rendered anywhere. Awaiting a real URL from James. */
  live: boolean;
  /** Person profiles belong on James. Organization profiles belong on LiveWell. */
  owner: "person" | "org";
}

export const CHANNELS: Channel[] = [
  {
    id: "substack",
    label: "Substack",
    blurb: "New essays by email. Subscribe there, or read before you decide.",
    url: "https://substack.com/@jamesbell333289",
    live: true,
    owner: "person",
  },
  {
    id: "facebook",
    label: "Facebook",
    blurb: "Short pastoral notes, most days. The largest room James writes into.",
    url: "https://www.facebook.com/james.bell.609252",
    live: true,
    owner: "person",
  },
  {
    id: "livewell-facebook",
    label: "LiveWell on Facebook",
    blurb: "The LiveWell Page: an essay at noon and a short Bible film every evening.",
    // The Page James created on 2026-12-01; he asked for it in the footer that day.
    url: "https://www.facebook.com/livewellbyjamesbell",
    live: true,
    owner: "org",
  },
  {
    id: "youtube",
    label: "YouTube",
    blurb: "The LiveWell films: the Bible's big story, what Christians believe, and hard questions answered.",
    // The LiveWell channel (handle set 2026-11-26), read on 2026-12-01.
    url: "https://www.youtube.com/@livewellbyjamesbell",
    live: true,
    owner: "org",
  },
  {
    id: "ends",
    label: "ENDS (Ends of the Earth Initiative)",
    blurb: "James founded it. It trains local shepherds, sends them out, and helps the churches they plant do the same.",
    // Confirmed by James on 2026-11-18 and read on that day. Link the home
    // page only: ENDS is not taking gifts, and LiveWell sends no one to give.
    url: "https://endsinitiative.org",
    live: true,
    owner: "person",
  },
  // The Following the Way podcast is off the site for now (James,
  // 2026-11-18): it has no address yet. Add it back here when it has one.
];

/** The channels with a real URL, in display order. */
export function liveChannels(): Channel[] {
  return CHANNELS.filter((c) => c.live && c.url.trim().length > 0);
}

/** The site's own feed of essays, for reader apps (api/index.ts rssLiveWell). */
export const RSS_PATH = "/rss.xml";

export interface FollowLink {
  id: string;
  label: string;
  href: string;
  /** false: a path on this site, opened in place. */
  external: boolean;
}

/**
 * The "Follow James" row (components/FollowRow.tsx), in order: Substack,
 * Facebook, LiveWell on Facebook, YouTube, RSS. A channel joins the row only with a real https address.
 * Links only: nothing from Facebook or Substack is
 * imported or embedded on this site.
 */
export function followLinks(): FollowLink[] {
  const live = liveChannels();
  const pick = (id: string, label: string): FollowLink[] => {
    const c = live.find((x) => x.id === id);
    return c && c.url.startsWith("https://") ? [{ id, label, href: c.url, external: true }] : [];
  };
  return [
    ...pick("substack", "Substack"),
    ...pick("facebook", "Facebook"),
    ...pick("livewell-facebook", "LiveWell on Facebook"),
    ...pick("youtube", "YouTube"),
    { id: "rss", label: "RSS", href: RSS_PATH, external: false },
  ];
}

/** One channel's address, or null when it is not live. */
export function channelUrl(id: string): string | null {
  return liveChannels().find((c) => c.id === id)?.url ?? null;
}

/** Canonical external profiles, for the Person schema's sameAs. */
export const SAME_AS: string[] = liveChannels().map((c) => c.url);

/** Profiles that identify James himself. */
export const PERSON_SAME_AS: string[] = liveChannels().filter((c) => c.owner === "person").map((c) => c.url);

/** Profiles that identify LiveWell as a publication. */
export const ORG_SAME_AS: string[] = liveChannels().filter((c) => c.owner === "org").map((c) => c.url);

/** Stable entity IDs on the canonical host. Domain migration updated the host; the fragment stays. */
export const PERSON_ID = "https://readlivewell.com/about#james-bell";
export const ORG_ID = "https://readlivewell.com/#organization";
export const SITE_ID = "https://readlivewell.com/#website";
