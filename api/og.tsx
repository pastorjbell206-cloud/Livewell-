// Dynamic Open Graph image for essays — Vercel Edge function via @vercel/og.
//
// Renders a 1200×630 branded card from query params:
//   /api/og?title=Essay%20Title&pillar=Theological%20Depth
//
// Brand: dark #1a1814 surface, mustard accent, standalone LiveWell wordmark.
// Cached immutably for a year (the title/pillar are the only inputs, so a
// given URL always renders the same card).
import { ImageResponse } from "@vercel/og";

export const config = { runtime: "edge" };

const CHARCOAL = "#1a1814";
const MUSTARD = "#D4A017";
const CREAM = "#F4F1EA";

// The site's own faces (client/public/fonts/og). A card must never fail for
// want of one: a file that does not arrive leaves the renderer's own sans.
async function face(origin: string, file: string): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(`${origin}/fonts/og/${file}`);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function handler(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const [serif, sans] = await Promise.all([
    face(origin, "cormorant-garamond-600.ttf"),
    face(origin, "inter-500.ttf"),
  ]);
  const fonts = [
    ...(serif ? [{ name: "Cormorant Garamond", data: serif, weight: 600 as const, style: "normal" as const }] : []),
    ...(sans ? [{ name: "Inter", data: sans, weight: 500 as const, style: "normal" as const }] : []),
  ];

  const rawTitle = (searchParams.get("title") || "LiveWell")
    .trim()
    .replace(/(^|[\s([])"/g, "$1\u201c")
    .replace(/"/g, "\u201d")
    .replace(/'/g, "\u2019");
  // Keep the card readable — long headlines get clamped.
  const title = rawTitle.length > 140 ? `${rawTitle.slice(0, 137)}…` : rawTitle;
  const pillar = (searchParams.get("pillar") || "").trim();

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          backgroundColor: CHARCOAL,
          padding: "72px 80px",
          fontFamily: serif ? "Cormorant Garamond" : "serif",
        }}
      >
        {/* Top rule + pillar eyebrow */}
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ width: 56, height: 4, backgroundColor: MUSTARD }} />
          {pillar ? (
            <div
              style={{
                marginLeft: 20,
                color: MUSTARD,
                fontSize: 24,
                letterSpacing: 4,
                textTransform: "uppercase",
                fontFamily: sans ? "Inter" : "sans-serif",
              }}
            >
              {pillar}
            </div>
          ) : null}
        </div>

        {/* Headline */}
        <div
          style={{
            display: "flex",
            color: CREAM,
            fontSize: title.length > 90 ? 68 : title.length > 50 ? 82 : 100,
            lineHeight: 1.05,
            letterSpacing: -1,
            maxWidth: 1040,
          }}
        >
          {title}
        </div>

        {/* Wordmark */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", color: CREAM, fontSize: 46, letterSpacing: -0.5 }}>
            Live<span style={{ color: MUSTARD }}>Well</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      ...(fonts.length ? { fonts } : {}),
      headers: {
        "Cache-Control": "public, immutable, max-age=31536000",
      },
    }
  );
}
