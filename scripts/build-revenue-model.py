"""Writes docs/growth/revenue-model.xlsx. Run by hand: python3 scripts/build-revenue-model.py
Every number a person may change is blue. Running it again starts the workbook over."""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.formatting.rule import CellIsRule
from openpyxl.utils import get_column_letter as L

wb = Workbook()
HEAD, IN, BOLD = Font(bold=True, color="FFFFFF"), Font(color="1F4FBF"), Font(bold=True)
DARK, SOFT, FLAG = PatternFill("solid", fgColor="1A1A1A"), PatternFill("solid", fgColor="EDE8DC"), PatternFill("solid", fgColor="FFF2CC")
WRAP = Alignment(wrap_text=True, vertical="top")
USD, NUM, PCT = '"$"#,##0', "#,##0", "0.0%"

def head(ws, r, cells):
    for c, t in enumerate(cells, 1):
        x = ws.cell(r, c, t); x.font, x.fill, x.alignment = HEAD, DARK, WRAP

def widths(ws, *w):
    for i, n in enumerate(w, 1): ws.column_dimensions[L(i)].width = n

# --- Read me
ws = wb.active; ws.title = "Read me"; widths(ws, 110)
for i, t in enumerate([
    "LiveWell revenue model and weekly scorecard",
    "None of this is a forecast. It is arithmetic on assumptions you can change. Blue numbers are inputs; black numbers are formulas.",
    "\"Reported\" means James gave the figure and nobody has checked it against the platform. \"Assumption\" means it was chosen to make the arithmetic work and has no evidence behind it yet. \"Published rate\" comes from the platform's own page. Replace the first two with real numbers as they come in.",
    "Yellow means the real figure exists and was not available when this was made. Fill those in first, starting with the paid subscriber count.",
    "The goal of $5,000 a month is NEW media income (Facebook, YouTube, TikTok and paid Substack) over what comes in today. Books, guides, sponsors and speaking are shown separately and do not count toward it.",
    "Revenue is not profit. Every stream is shown after its own fees and printing, then operating costs come off the total.",
    "No double counting: a paid subscriber is counted once, on Substack. An Amazon sale is counted once, as the royalty. A sale on the site is counted once, from Stripe. A signup that was started on the site is never counted as a subscriber.",
    "The Academy is free by James's decision and stays at zero. Gifts and suggested gifts are left out: they are not sales and are not part of the goal.",
], 1):
    c = ws.cell(i, 1, t); c.alignment = WRAP
ws["A1"].font = Font(bold=True, size=16)

# --- Assumptions
A = wb.create_sheet("Assumptions"); widths(A, 52, 15, 15, 15, 17, 62)
head(A, 1, ["In month 12 unless it says otherwise", "Conservative", "Established", "Breakout", "Kind", "Where it comes from"])
ref = {}; r = 2
def section(t):
    global r
    A.cell(r, 1, t).font = BOLD
    for c in range(1, 7): A.cell(r, c).fill = SOFT
    r += 1
def row(key, name, vals, fmt, kind, note, flag=False):
    global r
    A.cell(r, 1, name)
    for i, v in enumerate(vals):
        x = A.cell(r, 2 + i, v); x.number_format = fmt
        if not str(v).startswith("="): x.font = IN
        if flag: x.fill = FLAG
    A.cell(r, 5, kind); A.cell(r, 6, note).alignment = WRAP
    ref[key] = r; r += 1
section("Today")
row("fb0", "Facebook income a month", [1000]*3, USD, "Reported", "James. Check: Meta payout statements for the last three months.", True)
row("free0", "Free subscribers", [3000]*3, NUM, "Reported", "James. Substack's public page shows 2.6K+ (23 December 2026). Check the dashboard.", True)
row("paid0", "Paid subscribers", [100]*3, NUM, "Reported", "James. Substack's public page data puts paid in the tens, which would be under 100. Check the dashboard, and leave out complimentary subscriptions.", True)
section("Substack")
row("price", "Price a month", [5]*3, '"$"0.00', "Public page", "Substack about page, 23 December 2026: $5 a month or $40 a year on the web; $7 or $55 through the iPhone app. A yearly reader pays about $3.33 a month, so this is the high side.")
row("newfree", "New confirmed free subscribers a month", [120, 500, 1800], NUM, "Assumption", "The number the whole plan turns on. Replace after four weeks of real counts.")
row("conv", "Of those, share who go paid", [0.02, 0.03, 0.04], PCT, "Assumption", "Today's ratio is 100 of 3,000, about 3.3%, if both figures hold.")
row("churn", "Paid subscribers lost each month", [0.05, 0.04, 0.03], PCT, "Assumption", "Substack's dashboard shows the real figure.")
row("subfee", "Substack's share", [0.10]*3, PCT, "Published rate", "Substack FAQ: 10% on paid subscriptions.")
row("cardpct", "Card fee and recurring billing fee", [0.036]*3, PCT, "Published rate", "2.9% card fee (Substack FAQ) plus 0.7% recurring billing; sources differ, some say 0.5%.")
row("cardfix", "Card fee, fixed, each payment", [0.30]*3, '"$"0.00', "Published rate", "Substack FAQ, US cards. Annual plans pay this once a year, not twelve times.")
section("Facebook")
row("reach", "Reach a month", [18e6, 22e6, 30e6], NUM, "Reported / assumption", "James reports 18 to 25 million. Above that is assumption.")
row("fbrate", "Income for each 1,000 reached", [0.055, 0.09, 0.15], '"$"0.000', "Assumption", "Today is about $0.04 to $0.06 on the reported figures. Longer original video is the lever being tested.")
section("YouTube")
row("ytok", "In the Partner Program? (1 yes, 0 no)", [0, 1, 1], "0", "Assumption", "Ad income needs 1,000 subscribers and 4,000 watch hours in a year, or 10 million Shorts views in 90 days, then a review.")
row("ytlong", "Views of long videos a month", [5000, 60000, 300000], NUM, "Assumption", "No YouTube figures were given.")
row("ytrpm", "Income for each 1,000 long views", [3, 4, 5], '"$"0.00', "Assumption", "")
row("ytshort", "Shorts views a month", [50000, 500000, 3e6], NUM, "Assumption", "")
row("ytsrpm", "Income for each 1,000 Shorts views", [0.03, 0.05, 0.07], '"$"0.00', "Assumption", "")
section("TikTok")
row("ttok", "In Creator Rewards? (1 yes, 0 no)", [0, 1, 1], "0", "Assumption", "Reported to need 10,000 followers, 100,000 views in 30 days, and original videos over a minute. Check in the app.")
row("ttviews", "Qualified views a month", [0, 200000, 1.5e6], NUM, "Assumption", "Not all views: only the ones TikTok counts.")
row("ttrpm", "Income for each 1,000 qualified views", [0.4, 0.5, 0.6], '"$"0.00', "Assumption", "")
section("Books on Amazon (none is for sale today)")
row("units", "Paperbacks sold a month", [20, 120, 500], NUM, "Assumption", "Zero until a title is live.")
row("list", "List price", [16.99]*3, '"$"0.00', "Placeholder", "No price is approved. This one is only for the arithmetic.", True)
row("pages", "Pages", [220]*3, NUM, "Placeholder", "Replace with each finished book's page count.", True)
row("print", "Printing cost a copy", [f"=1+0.012*{c}{r-1}" for c in "BCD"], '"$"0.00', "Published rate", "KDP help: $1.00 plus $0.012 a page, black ink, US.")
row("roy", "Royalty a copy", [f"=IF({c}{r-3}>=9.99,0.6,0.5)*{c}{r-3}-{c}{r-1}" for c in "BCD"], '"$"0.00', "Published rate", "KDP help: 60% of list at $9.99 and up, 50% below, less printing.")
section("Study guides and resources on the site")
row("orders", "Paid orders a month", [8, 40, 150], NUM, "Assumption", "Stripe holds the real count. Replace it.")
row("aov", "Average order", [14]*3, '"$"0.00', "From the site", "68 of the 111 titles are $14; church licenses are $49. Replace with Stripe's average.")
row("refund", "Share refunded", [0.02, 0.03, 0.03], PCT, "Assumption", "The policy is a full refund for 60 days.")
section("Everything else")
row("acad", "Academy income", [0]*3, USD, "Decision", "Free, by James's decision.")
row("spons", "Sponsorship a month", [0, 0, 750], USD, "Assumption", "None approved. Zero unless James approves one by name.")
row("talks", "Paid speaking dates a month", [0, 0.5, 1.5], "0.0", "Assumption", "")
row("fee", "Kept from each date after travel", [800]*3, USD, "Assumption", "")
section("Operating costs a month")
row("edit", "Video editing", [200, 900, 2500], USD, "Assumption", "Nothing is hired or approved.")
row("tools", "Software and hosting", [100, 150, 300], USD, "Assumption", "Replace with real bills.")
row("other", "Proof copies, art, other", [50, 150, 400], USD, "Assumption", "")
A.freeze_panes = "B2"

# --- Substack by month
S = wb.create_sheet("Paid subscribers"); widths(S, 10, 15, 15, 15)
S["A1"] = "Paid subscribers at the end of each month: last month's, less those lost, plus new ones who go paid."
head(S, 2, ["Month", "Conservative", "Established", "Breakout"])
for m in range(13):
    S.cell(3 + m, 1, m)
    for i, c in enumerate("BCD"):
        a = lambda k: f"Assumptions!{c}${ref[k]}"
        S.cell(3 + m, 2 + i, f"={a('paid0')}" if m == 0 else f"={c}{2+m}*(1-{a('churn')})+{a('newfree')}*{a('conv')}").number_format = NUM

# --- Scenarios
M = wb.create_sheet("Scenarios"); widths(M, 46, 15, 15, 15, 60)
head(M, 1, ["Month 12, one month", "Conservative", "Established", "Breakout", "How"])
rr = {}; q = 2
def line(key, name, f, note="", bold=False, fmt=USD):
    global q
    M.cell(q, 1, name).font = BOLD if bold else Font()
    for c in "BCD":
        x = M[f"{c}{q}"]; x.value = "=" + f(c, lambda k: f"Assumptions!{c}{ref[k]}", lambda k: f"{c}{rr[k]}"); x.number_format = fmt
        if bold: x.font, x.fill = BOLD, SOFT
    M.cell(q, 5, note).alignment = WRAP; rr[key] = q; q += 1
line("fb", "1. Facebook", lambda c, a, s: f"{a('reach')}/1000*{a('fbrate')}", "Reach times the rate actually earned")
line("yt", "2. YouTube", lambda c, a, s: f"{a('ytok')}*({a('ytlong')}/1000*{a('ytrpm')}+{a('ytshort')}/1000*{a('ytsrpm')})", "After YouTube's share")
line("tt", "3. TikTok", lambda c, a, s: f"{a('ttok')}*{a('ttviews')}/1000*{a('ttrpm')}")
line("sub", "4. Paid Substack, after fees", lambda c, a, s: f"'Paid subscribers'!{c}15*({a('price')}*(1-{a('subfee')}-{a('cardpct')})-{a('cardfix')})", "As if everyone paid monthly")
line("media", "Media income", lambda c, a, s: f"SUM({c}{rr['fb']}:{c}{rr['sub']})", "", True)
line("base", "Less today's media income", lambda c, a, s: f"{a('fb0')}+{a('paid0')}*({a('price')}*(1-{a('subfee')}-{a('cardpct')})-{a('cardfix')})", "Reported Facebook income, and the reported 100 paid at the price entered")
line("inc", "New media income", lambda c, a, s: f"{s('media')}-{s('base')}", "Compare with the goal", True)
line("goal", "Goal", lambda c, a, s: "5000")
line("gap", "Over or (under) the goal", lambda c, a, s: f"{s('inc')}-{s('goal')}", "", True, '"$"#,##0;[Red]("$"#,##0)')
line("bk", "5. Book royalties", lambda c, a, s: f"{a('units')}*{a('roy')}", "After printing")
line("gd", "6. Study guides, after fees and refunds", lambda c, a, s: f"{a('orders')}*((1-{a('refund')})*{a('aov')}-({a('aov')}*0.029+0.3))", "Stripe keeps its fee on a refund")
line("ac", "7. Academy", lambda c, a, s: a("acad"))
line("sp", "8. Sponsorship", lambda c, a, s: a("spons"))
line("sk", "9. Speaking", lambda c, a, s: f"{a('talks')}*{a('fee')}")
line("contrib", "Everything, after each stream's own costs", lambda c, a, s: f"{s('media')}+SUM({c}{rr['bk']}:{c}{rr['sk']})", "", True)
line("opex", "Less operating costs", lambda c, a, s: f"{a('edit')}+{a('tools')}+{a('other')}")
line("net", "Left before tax", lambda c, a, s: f"{s('contrib')}-{s('opex')}", "Not profit in the tax sense. Ask an accountant.", True)
M.freeze_panes = "B2"

# --- Weekly scorecard
W = wb.create_sheet("Weekly scorecard"); widths(W, 40, 34, *([12] * 13))
W["A1"] = "Ten minutes each Monday. Leave a cell empty when the number is not known. Never estimate one here."
head(W, 2, ["Measure", "Where to read it"] + [f"Week {i}" for i in range(1, 14)])
rows = [
 ("Week starting", "", None), ("TRAFFIC", "", 0), ("Visitors", "Vercel, Analytics", None), ("From search", "Vercel, Referrers: google, bing", None),
 ("From Facebook", "Vercel, UTM source facebook", None), ("Clicks from Google", "Search Console, Performance", None),
 ("ENGAGEMENT", "", 0), ("Went on from an essay", "Vercel, event essay_next_click", None), ("Facebook reach", "Meta, Insights", None), ("YouTube watch hours", "YouTube Studio", None),
 ("SUBSCRIPTIONS", "", 0), ("Signups started on the site", "Vercel, event newsletter_signup_started", None), ("Confirmed new free subscribers", "Substack dashboard", None),
 ("New paid", "Substack dashboard", None), ("Paid lost", "Substack dashboard", None), ("Free subscribers now", "Substack dashboard", None), ("Net paid", "formula", "={c}14-{c}15"),
 ("Started who confirmed", "formula", '=IF(N({c}12)=0,"",{c}13/{c}12)'),
 ("SALES", "", 0), ("Checkouts opened", "Vercel, event checkout_started", None), ("Paid orders", "Stripe, Payments", None), ("Sales after refunds and fees", "Stripe, Balance", None), ("Book royalties", "KDP Reports", None),
 ("COSTS", "", 0), ("Spent this week", "Receipts", None), ("Hours James gave", "", None), ("NEXT", "", 0), ("One thing that worked", "", None), ("One thing to stop", "", None), ("Next action, and whose", "", None)]
for i, (n, w, f) in enumerate(rows, 3):
    W.cell(i, 1, n); W.cell(i, 2, w)
    if f == 0:
        for c in range(1, 16): W.cell(i, c).fill = SOFT
        W.cell(i, 1).font = BOLD
    for c in range(3, 16):
        if isinstance(f, str): W.cell(i, c, f.format(c=L(c)))
idx = {n: i for i, (n, _, _) in enumerate(rows, 3)}
for c in range(3, 16):
    k = L(c)
    W[f"{k}{idx['Net paid']}"] = f"=IF(COUNT({k}{idx['New paid']},{k}{idx['Paid lost']})<2,\"\",{k}{idx['New paid']}-{k}{idx['Paid lost']})"
    x = W[f"{k}{idx['Started who confirmed']}"]
    a, b = f"{k}{idx['Signups started on the site']}", f"{k}{idx['Confirmed new free subscribers']}"
    x.value = f'=IF(OR(N({a})=0,{b}=""),"",{b}/{a})'; x.number_format = PCT
W.cell(len(rows) + 4, 1, "\"Started who confirmed\" is a rough guide: Substack's own app and Facebook also bring subscribers who never touched the site, so it can pass 100%.")
W.freeze_panes = "C3"
wb.save("docs/growth/revenue-model.xlsx")
