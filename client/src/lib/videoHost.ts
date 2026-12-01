/**
 * Where the hosted videos are read from: the site's video store, as each data
 * file names it (scripts/build-shorts.mjs).
 *
 * On a developer's own machine only, VITE_SHORTS_HOST points the players at
 * another server (one handing out the videos' folder, before an upload). It is
 * read only by the dev server (`import.meta.env.DEV`), so a production build
 * always uses the store whatever the variable holds.
 */
const LOCAL: string | undefined = import.meta.env.DEV ? (import.meta.env.VITE_SHORTS_HOST as string | undefined) : undefined;

/** `host` is the data file's own ("https://.../shorts"); its last part names the folder. */
export function videoHost(host: string): string {
  return LOCAL ? `${LOCAL.replace(/\/$/, "")}/${host.split("/").pop()}` : host;
}
