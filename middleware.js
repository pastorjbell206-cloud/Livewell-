/* global URL, fetch, Headers, Response */
/**
 * Unknown slugs under the content prefixes are a real 404.
 *
 * The set is client/public/known-paths.json, built from the same indexes
 * the site already trusts. A browser and Googlebot get the same response.
 * Redirects in vercel.json run before this, so an old book address still
 * redirects. /admin, /preview, /study/word and certificate names are not
 * in the matcher.
 */
import known from "./client/public/known-paths.json";
import { isUnknownSlug } from "./scripts/lib/slug-guard-core.mjs";

const KNOWN = new Set(known.paths);

export const config = {
  matcher: [
    "/writing/:path*",
    "/books/:path*",
    "/answers/:path*",
    "/wisdom/:path*",
    "/how-tos/:path*",
    "/studyguides/:path*",
    "/help/:path*",
    "/plans/:path*",
    "/topics/:path*",
    "/pathways/:path*",
    "/life/:path*",
    "/family/devotions/:path*",
    "/theology/doctrine/:path*",
    "/theology/history/:path*",
    "/tracks/:path*",
    "/questions/:path*",
    "/study/bible/:path*",
    "/study/explorer/:path*",
    "/study/films/watch/:path*",
    "/academy/:path*",
    "/group-guide/:path*",
    "/reading-paths/:path*",
    "/resources/context/:path*",
    "/resources/creeds/:path*",
    "/nation/:path*",
    "/compare/:path*",
    "/preview/:path*",
    "/study/word/:path*",
  ],
};

export default async function middleware(request) {
  const url = new URL(request.url);
  if (!isUnknownSlug(url.pathname, KNOWN)) return;

  const page = await fetch(new URL("/404.html", url.origin));
  const body = await page.arrayBuffer();
  const headers = new Headers();
  headers.set("content-type", page.headers.get("content-type") || "text/html; charset=utf-8");
  headers.set("x-robots-tag", "noindex");
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  return new Response(body, { status: 404, headers });
}
