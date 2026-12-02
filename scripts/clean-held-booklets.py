"""Make PCN-free copies of the seven held church-leader booklets.

Reads content/held-booklets/<slug>/ (left untouched) and writes
client/public/ebook/<slug>/ in the repo given as argv[1].
Every change is listed in EDITS; nothing else in the text moves.
"""
import os, re, sys, zipfile
import pymupdf

REPO = sys.argv[1]
FONT = os.path.join(REPO, "scripts/book-pipeline/fonts/IBMPlexSerif-Regular.ttf")
RIGHT = 375.9  # right edge of the justified text block

PUB = "LiveWell by James Bell"
URL = "livewellbyjamesbell.co"

# (slug, file stem): [(page, line text as printed, new line text or None to drop, justify)]
TITLE_LINES = [("Pastors Connection Network", PUB, False), ("pastorsconnectionnetwork.com", URL, False)]
PDF_EDITS = {
    ("what-elders-are-for", "What-Elders-Are-For"): [
        (4, *TITLE_LINES[0]), (4, *TITLE_LINES[1]),
        (4, "Copyright © Pastors Connection Network", "Copyright © James Bell", False),
        (4, "The Trench Work Series is published by Pastors", "The Trench Work Series is published by LiveWell", True),
        (4, "Connection Network for the equipping of pastors and church", "by James Bell for the equipping of pastors and church", True),
        (59, *TITLE_LINES[0]), (59, *TITLE_LINES[1]),
    ],
    ("qualified-elder", "Qualified"): [(4, *TITLE_LINES[0]), (4, *TITLE_LINES[1])],
    ("finding-installing-elders", "Finding-and-Installing-Elders"): [(4, *TITLE_LINES[0]), (4, *TITLE_LINES[1])],
    ("when-elders-disagree", "When-Elders-Disagree"): [(4, *TITLE_LINES[0]), (4, *TITLE_LINES[1])],
    ("removing-an-elder", "Removing-an-Elder"): [
        (4, *TITLE_LINES[0]), (4, *TITLE_LINES[1]),
        (31, "pastoral friend, a coach, a counselor, a PCN cohort partner.", "pastoral friend, a coach, a counselor, a peer cohort partner.", True),
    ],
    ("the-patient-pastor", "The-Patient-Pastor"): [
        (29, "rarely provides unless it is actively sought. The PCN cohort", "rarely provides unless it is actively sought. The peer cohort", True),
    ],
    ("changing-the-unchangeable", "Changing-the-Unchangeable"): [
        (28, "yourself that is outside your congregation. A PCN cohort, a", "yourself that is outside your congregation. A peer cohort, a", True),
    ],
}

# The same changes in the EPUB text (exact substrings of the XHTML).
EPUB_EDITS = [
    ("<p>Pastors Connection Network</p>", f"<p>{PUB}</p>"),
    ("<p>pastorsconnectionnetwork.com</p>", f"<p>{URL}</p>"),
    ("<p>Copyright © Pastors Connection Network</p>", "<p>Copyright © James Bell</p>"),
    ("is published by Pastors Connection Network for the equipping", f"is published by {PUB} for the equipping"),
    ("a PCN cohort partner", "a peer cohort partner"),
    ("The PCN cohort model exists", "The peer cohort model exists"),
    ("A PCN cohort, a pastoral mentor", "A peer cohort, a pastoral mentor"),
]
BANNED = re.compile(r"pastors ?connection|\bPCN\b", re.I)


def page_lines(page):
    """Each printed line: its text, bbox, and first span (font, size, colour, origin).
    PDFKit sets justified lines word by word, so words sharing a baseline are joined."""
    rows = {}
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            sp = l["spans"]
            key = round(sp[0]["origin"][1], 1)
            rows.setdefault(key, []).append(l)
    out = []
    for key, ls in rows.items():
        ls.sort(key=lambda l: l["bbox"][0])
        text = " ".join("".join(s["text"] for s in l["spans"]).strip() for l in ls)
        x0 = min(l["bbox"][0] for l in ls); x1 = max(l["bbox"][2] for l in ls)
        y0 = min(l["bbox"][1] for l in ls); y1 = max(l["bbox"][3] for l in ls)
        out.append({"text": text, "rect": pymupdf.Rect(x0, y0, x1, y1), "span": ls[0]["spans"][0]})
    return out


def clean_pdf(src, dst, edits):
    doc = pymupdf.open(src)
    font = pymupdf.Font(fontfile=FONT)
    for pno in sorted({e[0] for e in edits}):
        page = doc[pno]
        lines = page_lines(page)
        todo = []
        for _, old, new, justify in [e for e in edits if e[0] == pno]:
            hit = [l for l in lines if l["text"] == old]
            assert len(hit) == 1, (src, pno, old, [l["text"] for l in lines])
            l = hit[0]
            r = pymupdf.Rect(l["rect"].x0 - 1, l["rect"].y0 + 2, l["rect"].x1 + 1, l["rect"].y1 - 2)
            page.add_redact_annot(r, fill=False)
            todo.append((l, new, justify))
        page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
        page.insert_font(fontname="plexreg", fontfile=FONT)
        for l, new, justify in todo:
            if new is None:
                continue
            s = l["span"]; size = s["size"]; x, y = s["origin"]
            c = s["color"]; color = ((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255
            words = new.split(" ")
            widths = [font.text_length(w, fontsize=size) for w in words]
            gap = font.text_length(" ", fontsize=size)
            if justify and len(words) > 1:
                gap = (RIGHT - x - sum(widths)) / (len(words) - 1)
                assert gap > 0, (new, gap)
            for w, wd in zip(words, widths):
                page.insert_text((x, y), w, fontname="plexreg", fontsize=size, color=color)
                x += wd + gap
    doc.save(dst, garbage=3, deflate=True)
    doc.close()


def clean_epub(src, dst, cover):
    zin = zipfile.ZipFile(src)
    with zipfile.ZipFile(dst, "w") as zout:
        # mimetype first and stored, as the EPUB spec requires
        zout.writestr(zipfile.ZipInfo("mimetype"), zin.read("mimetype"), compress_type=zipfile.ZIP_STORED)
        for item in zin.infolist():
            if item.filename == "mimetype":
                continue
            data = zin.read(item.filename)
            if item.filename == "OEBPS/cover.jpg":
                data = open(cover, "rb").read()
            elif item.filename.endswith((".xhtml", ".opf", ".ncx", ".html")):
                t = data.decode("utf-8")
                for a, b in EPUB_EDITS:
                    t = t.replace(a, b)
                assert not BANNED.search(t), (src, item.filename)
                data = t.encode("utf-8")
            zout.writestr(item.filename, data, compress_type=zipfile.ZIP_DEFLATED)


for (slug, stem), edits in PDF_EDITS.items():
    src = os.path.join(REPO, "content/held-booklets", slug)
    out = os.path.join(REPO, "client/public/ebook", slug)
    os.makedirs(out, exist_ok=True)
    clean_pdf(os.path.join(src, stem + ".pdf"), os.path.join(out, stem + ".pdf"), edits)
    clean_epub(os.path.join(src, stem + ".epub"), os.path.join(out, stem + ".epub"),
               os.path.join(REPO, "client/public/covers", slug + ".jpg"))
    # check: no PCN left, page count unchanged, every other line unchanged
    a = pymupdf.open(os.path.join(src, stem + ".pdf")); b = pymupdf.open(os.path.join(out, stem + ".pdf"))
    assert len(a) == len(b)
    changed = 0
    for pa, pb in zip(a, b):
        assert not BANNED.search(pb.get_text()), (slug, pb.number)
        la = [l["text"] for l in page_lines(pa)]; lb = [l["text"] for l in page_lines(pb)]
        diff = sorted(set(la) ^ set(lb))
        changed += len(set(la) - set(lb))
    print(f"{slug}: {len(b)} pages, {changed} lines changed (expected {len(edits)})")
    assert changed == len(edits), slug
