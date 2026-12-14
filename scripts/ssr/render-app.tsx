/**
 * The app rendered once in Node, at one address, for scripts/prerender-heads.mjs
 * (scripts/lib/prerender-ssr.mjs bundles this file). React waits for the
 * page's lazy code; nothing is fetched (the API and the data files answer
 * nothing here), so a page whose words come from its own source shows them,
 * and a page that waits on data shows its loading state, which the caller
 * leaves alone. The one answer it is given is the giving switch's.
 */
import { prerenderToNodeStream } from "react-dom/static";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import { getQueryKey } from "@trpc/react-query";
import { trpc } from "@/lib/trpc";
import { GIVING } from "@/lib/giving";
import App from "@/App";
import RoadPlate from "@/components/art/RoadPlate";
import { renderToStaticMarkup } from "react-dom/server";

export function renderWelcomeArt() {
  return renderToStaticMarkup(<RoadPlate decorative />);
}

export async function renderApp(ms = 8000): Promise<string> {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
  // The giving switch's answer, as the server gives it once its key is set
  // (James opened giving on 2026-11-25): a download's words beside the ask
  // read as the live page reads them, never "free" beside a suggested gift.
  queryClient.setQueryData(getQueryKey(trpc.giving.status, undefined, "query"), { open: GIVING.open });
  const client = trpc.createClient({
    links: [httpBatchLink({ url: "http://localhost/api/trpc", transformer: superjson, fetch: () => new Promise<Response>(() => {}) })],
  });
  // A page that never settles here (a part waiting on data) is given up on.
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), ms);
  const { prelude } = await prerenderToNodeStream(
    <trpc.Provider client={client} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </trpc.Provider>,
    { signal: stop.signal },
  ).finally(() => clearTimeout(timer));
  let html = "";
  for await (const chunk of prelude) html += chunk.toString();
  // No timers left behind (a query's garbage-collection clock would hold Node open for minutes).
  queryClient.clear();
  return html;
}
