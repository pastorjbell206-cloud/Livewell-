/**
 * Inline Markdown for the prerendered body. Links that point at this site,
 * another http(s) page, or an email are kept. Anything else (javascript:,
 * data:) is reduced to its label. The site's own absolute URLs become paths.
 */

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeHref(href) {
  const raw = String(href ?? "").trim();
  if (!/^(\/(?!\/)|https?:\/\/|mailto:)/.test(raw)) return null;
  const local = raw.replace(/^https?:\/\/(www\.)?(readlivewell\.com|livewellbyjamesbell\.co)/, "") || "/";
  return local;
}

export function inline(text) {
  const links = [];
  let t = String(text ?? "")
    .replace(/\[([^\]]+)\]\(((?:[^()]|\([^()]*\))+)\)/g, (_, label, href) => {
      const ok = safeHref(String(href).replace(/\s+"[^"]*"$/, ""));
      if (!ok) return label;
      links.push({ label, href: ok });
      return `\u0000${links.length - 1}\u0000`;
    })
    .replace(/`([^`]+)`/g, "$1");
  t = escapeHtml(t)
    .replace(/(\*\*|__)(.+?)\1/g, "<strong>$2</strong>")
    .replace(/(\*|_)(.+?)\1/g, "<em>$2</em>");
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => {
    const { label, href } = links[+i];
    return `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
  });
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function longDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function dayStamp(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

/** Byline. "Updated" is omitted when the two dates are the same day, or when there is no modified date. */
export function bylineHtml(author, publishedIso, modifiedIso) {
  const published = dayStamp(publishedIso);
  const modified = dayStamp(modifiedIso);
  if (!published) return `<p class="pre-byline">By <a href="/about" rel="author">${escapeHtml(author)}</a></p>`;
  let html = `<p class="pre-byline">By <a href="/about" rel="author">${escapeHtml(author)}</a> · <time datetime="${published}">${escapeHtml(longDate(publishedIso))}</time>`;
  if (modified && modified !== published) {
    html += ` · Updated <time datetime="${modified}">${escapeHtml(longDate(modifiedIso))}</time>`;
  }
  return `${html}</p>`;
}
