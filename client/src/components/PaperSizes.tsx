/**
 * The two paper sizes of one printable, as two links a thumb can hit: "US
 * Letter · A4". One wording and one size (44 px) wherever a printable is
 * offered in a line of prose; before 2026-12-01 each page drew its own, 17 to
 * 20 px tall. Plain links to the files, so the gift sheet
 * (components/DownloadGiftHost.tsx) treats them as it treats every download.
 */
export default function PaperSizes({ base, name }: { /** The file's address without "-letter.pdf" or "-a4.pdf". */ base: string; /** What it is, for a screen reader: "The Worry Journal, on paper". */ name: string }) {
  return (
    <span className="dl-sizes">
      <a href={`${base}-letter.pdf`} className="dl-link" aria-label={`${name}: US Letter PDF`}>
        US Letter
      </a>
      <span aria-hidden="true">·</span>
      <a href={`${base}-a4.pdf`} className="dl-link" aria-label={`${name}: A4 PDF`}>
        A4
      </a>
    </span>
  );
}
