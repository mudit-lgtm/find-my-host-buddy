"""Generate the blog's flowchart / diagram images.

Each diagram is drawn as an SVG from simple primitives, then rendered to PNG
with Playwright (Chromium) so fonts are baked in. Output: public/images/guides/.

Run:  python3 scripts/diagrams/build.py [--fonts DIR_WITH_SPACE_GROTESK_WOFF2]
"""
from __future__ import annotations

import base64
import html
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "images" / "guides"

INK = "#10213A"
MUTED = "#5B6B82"
LINE = "#8A99AD"
RULE = "#DCE3EC"
SOFT = "#F4F7FB"
BLUE = "#1366E8"
BLUE_BG = "#E8F0FE"
TEAL = "#17A589"
TEAL_BG = "#E6F6F2"
AMBER = "#B7791F"
AMBER_BG = "#FFF7E6"
W = 1200

STYLES = {
    "plain": (SOFT, RULE),
    "blue": (BLUE_BG, BLUE),
    "teal": (TEAL_BG, TEAL),
    "amber": (AMBER_BG, AMBER),
}


def esc(s: str) -> str:
    return html.escape(s, quote=True)


class D:
    def __init__(self, height: int, title: str):
        self.h = height
        self.parts: list[str] = []
        self.text(40, 52, title, size=26, weight=700, family="display")

    # ---- primitives -------------------------------------------------------
    def text(self, x, y, s, size=16, weight=400, color=INK, anchor="start", family="sans"):
        fam = {"sans": "Inter, sans-serif", "display": "'Space Grotesk', Inter, sans-serif", "mono": "'DejaVu Sans Mono', monospace"}[family]
        self.parts.append(
            f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" font-weight="{weight}" fill="{color}" text-anchor="{anchor}">{esc(s)}</text>'
        )

    def box(self, x, y, w, h, title, lines=(), style="plain", mono_first=False, center=True, container=False):
        fill, stroke = STYLES[style]
        sw = 2 if style != "plain" else 1.5
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
        if container:
            self.text(x + 18, y + 32, title, size=18, weight=600, family="display")
            return
        cx = x + w / 2 if center else x + 18
        anchor = "middle" if center else "start"
        n = 1 + len(lines)
        top = y + h / 2 - (n - 1) * 12 + 6
        self.text(cx, top, title, size=18, weight=600, anchor=anchor, family="display")
        for i, ln in enumerate(lines):
            fam = "mono" if (mono_first and i == 0) else "sans"
            self.text(cx, top + 25 * (i + 1), ln, size=15 if fam == "sans" else 15, color=MUTED if fam == "sans" else INK, anchor=anchor, family=fam)

    def diamond(self, cx, cy, w, h, lines):
        pts = f"{cx},{cy - h/2} {cx + w/2},{cy} {cx},{cy + h/2} {cx - w/2},{cy}"
        self.parts.append(f'<polygon points="{pts}" fill="{AMBER_BG}" stroke="{AMBER}" stroke-width="2"/>')
        top = cy - (len(lines) - 1) * 11 + 6
        for i, ln in enumerate(lines):
            self.text(cx, top + 22 * i, ln, size=16, weight=600, anchor="middle", family="display")

    def arrow(self, pts, label=None, lx=None, ly=None, color=LINE, dashed=False):
        d = "M " + " L ".join(f"{x} {y}" for x, y in pts)
        dash = ' stroke-dasharray="6 6"' if dashed else ""
        self.parts.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="2"{dash} marker-end="url(#arrow)"/>')
        if label:
            if lx is None:
                (x1, y1), (x2, y2) = pts[0], pts[-1]
                lx, ly = (x1 + x2) / 2, (y1 + y2) / 2 - 10
            self.parts.append(f'<rect x="{lx - len(label)*4.1 - 6}" y="{ly - 15}" width="{len(label)*8.2 + 12}" height="22" rx="5" fill="#fff"/>')
            self.text(lx, ly + 1, label, size=14, color=MUTED, anchor="middle")

    def note(self, x, y, s, size=15, color=MUTED, anchor="start"):
        self.text(x, y, s, size=size, color=color, anchor=anchor)

    def svg(self) -> str:
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{self.h}" viewBox="0 0 {W} {self.h}">'
            f'<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">'
            f'<path d="M 0 0 L 10 5 L 0 10 z" fill="{LINE}"/></marker></defs>'
            f'<rect width="100%" height="100%" fill="#ffffff"/>'
            + "".join(self.parts)
            + "</svg>"
        )


# ---- diagrams ---------------------------------------------------------------

def find_host() -> D:
    d = D(560, "How a hosting lookup works")
    y, h, w = 110, 110, 230
    xs = [40, 330, 620, 910]
    d.box(xs[0], y, w, h, "Domain", ["example.com", "what you enter"], mono_first=True)
    d.box(xs[1], y, w, h, "IP address", ["203.0.113.10", "from the A record"], mono_first=True)
    d.box(xs[2], y, w, h, "Network (ASN)", ["AS24940", "who announces the IP"], mono_first=True)
    d.box(xs[3], y, w, h, "Hosting provider", ["Hetzner", "matched from the owner"], style="teal", mono_first=True)
    for a, b, lab in [(0, 1, "DNS lookup"), (1, 2, "IP registry"), (2, 3, "match")]:
        d.arrow([(xs[a] + w, y + h / 2), (xs[b], y + h / 2)], lab)
    d.diamond(735, 350, 300, 120, ["Is the owner a CDN", "like Cloudflare?"])
    d.arrow([(xs[2] + w / 2, y + h), (735, 290)])
    d.box(910, 300, 250, 100, "Done", ["the IP owner is the host"], style="teal")
    d.arrow([(885, 350), (910, 350)], "no", 897, 335)
    d.box(40, 300, 420, 100, "Look past the CDN", ["check MX/SPF records, subdomains", "and host-specific HTTP headers"], style="amber")
    d.arrow([(585, 350), (460, 350)], "yes", 522, 335)
    d.note(40, 470, "Nameservers are a weaker clue: they often belong to the registrar or a DNS service, not the web host.")
    d.note(40, 500, "Example values use documentation IP ranges.", size=13)
    return d


def cloudflare() -> D:
    d = D(560, "Why a host checker shows Cloudflare")
    d.box(40, 130, 220, 110, "Visitor", ["browser asks DNS", "for the site's IP"])
    d.box(400, 130, 300, 110, "Cloudflare edge", ["AS13335 IP address", "this is what lookups see"], style="blue", mono_first=False)
    d.box(860, 130, 300, 110, "Origin server", ["the real host", "IP hidden by the proxy"], style="teal")
    d.arrow([(260, 185), (400, 185)], "HTTPS request")
    d.arrow([(700, 185), (860, 185)], "forwards request")
    d.text(40, 462, "These public clues often reveal the origin server.", size=16, weight=600, family="display")
    clues = [
        ("MX and SPF records", "mail isn't proxied"),
        ("Unproxied subdomains", "mail., ftp., cpanel."),
        ("Host headers", "x-kinsta-cache, platform: hostinger"),
    ]
    for i, (t, s) in enumerate(clues):
        x = 40 + i * 380
        d.box(x, 330, 360, 100, t, [s], style="amber")
        d.arrow([(x + 180, 330), (1010, 245)], dashed=True)
    d.note(40, 510, "Sites on Cloudflare Pages or Workers are the exception: there, Cloudflare really is the host.")
    return d


def own_host() -> D:
    d = D(720, "Finding where your own website is hosted")
    d.box(450, 90, 300, 80, "Run the host checker", ["on your domain"], style="blue")
    d.diamond(600, 250, 330, 110, ["Result is a CDN", "(e.g. Cloudflare)?"])
    d.arrow([(600, 170), (600, 195)])
    d.box(40, 205, 360, 90, "Open your CDN dashboard", ["DNS tab: the A record is your origin"], style="amber")
    d.arrow([(435, 250), (400, 250)], "yes", 418, 235)
    d.diamond(600, 410, 330, 110, ["Result is a site builder", "(Wix, Shopify)?"])
    d.arrow([(600, 305), (600, 355)], "no", 620, 335)
    d.arrow([(220, 295), (220, 410), (435, 410)], "check that IP", 300, 395)
    d.box(840, 365, 320, 90, "Log in to that platform", ["hosting is part of it"], style="teal")
    d.arrow([(765, 410), (840, 410)], "yes", 802, 395)
    d.box(420, 520, 360, 80, "Search your inbox", ["company name + invoice / renewal"])
    d.arrow([(600, 465), (600, 520)], "no", 620, 497)
    d.box(420, 630, 360, 70, "Recover the account", ["reset password or prove ownership"], style="teal")
    d.arrow([(600, 600), (600, 630)])
    return d


def roles() -> D:
    d = D(560, "Four roles behind one website")
    d.box(450, 220, 300, 90, "example.com", ["one domain"], style="blue", mono_first=False)
    roles_ = [
        (40, 100, "Registrar", ["sells and renews the domain", "found with WHOIS"]),
        (840, 100, "DNS provider", ["answers lookups for the domain", "found in NS records"]),
        (40, 360, "Web host", ["runs the server for the site", "found from the IP owner"]),
        (840, 360, "Email host", ["receives the domain's mail", "found in MX records"]),
    ]
    for x, y, t, ls in roles_:
        d.box(x, y, 320, 110, t, ls, style="teal" if t == "Web host" else "plain")
    d.arrow([(450, 250), (360, 170)])
    d.arrow([(750, 250), (840, 170)])
    d.arrow([(450, 285), (360, 400)])
    d.arrow([(750, 285), (840, 400)])
    d.note(600, 520, "One company can fill all four roles, or each can be different.", anchor="middle")
    return d


def asn() -> D:
    d = D(540, "How an IP address maps to a network (ASN)")
    d.box(40, 110, 300, 110, "IP address", ["203.0.113.10", "the server you reached"], mono_first=True)
    d.box(450, 110, 300, 110, "IP block", ["203.0.113.0/24", "allocated by a registry"], mono_first=True)
    d.box(860, 110, 300, 110, "Autonomous system", ["AS64500", "network that announces it"], style="blue", mono_first=True)
    d.arrow([(340, 165), (450, 165)], "part of")
    d.arrow([(750, 165), (860, 165)], "announced by")
    d.box(860, 300, 300, 110, "Organisation", ["registry record for", "the ASN owner"], style="teal")
    d.arrow([(1010, 220), (1010, 300)], "registered to", 1010, 265)
    d.box(40, 300, 710, 110, "Regional internet registries", ["ARIN, RIPE NCC, APNIC, LACNIC, AFRINIC", "issue IP blocks and ASNs, and publish WHOIS / RDAP data"])
    d.arrow([(750, 355), (860, 355)], dashed=True)
    d.note(40, 480, "AS64500 and 203.0.113.0/24 are reserved documentation values used for illustration.", size=14)
    return d


def cms() -> D:
    d = D(720, "Identifying a site's CMS: a quick decision path")
    steps = [
        ("Generator meta tag?", "names the CMS and often its version"),
        ("Platform URL paths?", "/wp-content/, cdn.shopify.com, wixstatic"),
        ("Platform headers?", "powered-by: Shopify, server: Pepyaka"),
        ("Platform DNS?", "shops.myshopify.com, wixdns.net"),
    ]
    y = 100
    for i, (q, ex) in enumerate(steps):
        d.diamond(330, y + 55, 380, 100, [q])
        d.box(620, y + 15, 540, 80, "Found it", [ex], style="teal", center=False)
        d.arrow([(520, y + 55), (620, y + 55)], "yes", 570, y + 40)
        if i < len(steps) - 1:
            d.arrow([(330, y + 105), (330, y + 120)], None)
        y += 120
    d.box(140, y + 10, 380, 80, "Likely a custom or headless build", ["look for framework files like /_next/"], style="amber")
    d.arrow([(330, y - 15), (330, y + 10)], "no", 350, y + 2)
    return d


def dns_resolution() -> D:
    d = D(600, "How a DNS lookup finds an IP address")
    d.box(40, 250, 200, 100, "Your browser", ["needs example.com"])
    d.box(330, 250, 220, 100, "Recursive resolver", ["ISP, 1.1.1.1 or 8.8.8.8"], style="blue")
    servers = [
        (700, 90, "Root servers", ["\"ask .com\""]),
        (700, 250, ".com TLD servers", ["\"ask the domain's NS\""]),
        (700, 410, "Authoritative NS", ["\"A = 203.0.113.10\""]),
    ]
    for x, y, t, ls in servers:
        d.box(x, y, 300, 100, t, ls, style="teal" if t.startswith("Auth") else "plain")
    d.arrow([(240, 300), (330, 300)], "1")
    d.arrow([(550, 280), (700, 140)], "2")
    d.arrow([(550, 300), (700, 300)], "3")
    d.arrow([(550, 320), (700, 460)], "4")
    d.arrow([(330, 330), (240, 330)], "5 answer", 285, 360)
    d.note(1030, 140, "", size=1)
    d.note(40, 560, "The resolver caches each answer for its TTL, which is why DNS changes take time to spread.")
    return d


def migration() -> D:
    d = D(470, "Moving a website without downtime")
    steps = [
        ("Lower TTL", "a day before"),
        ("Back up", "files, DB, email"),
        ("Copy & test", "via hosts file"),
        ("Switch DNS", "A / CNAME records"),
        ("Issue SSL", "on the new host"),
        ("Wait a week", "then cancel old plan"),
    ]
    x, w = 40, 170
    for i, (t, s) in enumerate(steps):
        style = "teal" if i == len(steps) - 1 else ("blue" if i == 3 else "plain")
        d.box(x, 150, w, 110, f"{i + 1}. {t}", [s], style=style)
        if i < len(steps) - 1:
            d.arrow([(x + w, 205), (x + w + 22, 205)])
        x += w + 22
    d.note(40, 330, "Old host keeps serving visitors until step 4. After step 4, both servers run until every cached DNS answer expires.")
    d.note(40, 365, "Email is planned separately: keep the MX records unchanged unless you're moving mailboxes too.")
    return d


def hosting_request() -> D:
    d = D(520, "What happens when someone visits a website")
    d.box(40, 180, 200, 110, "Visitor", ["types example.com"])
    d.box(300, 60, 220, 90, "DNS", ["domain to IP address"])
    d.box(300, 290, 220, 110, "CDN (optional)", ["cached copy near", "the visitor"], style="blue")
    d.box(620, 150, 540, 170, "Web host's server", [], style="teal", container=True)
    d.box(645, 205, 150, 90, "Web server", ["Nginx, Apache"], style="plain")
    d.box(815, 205, 150, 90, "App code", ["PHP, Node"], style="plain")
    d.box(985, 205, 150, 90, "Database", ["MySQL"], style="plain")
    d.arrow([(140, 180), (300, 105)], "1. look up IP", 200, 120)
    d.arrow([(240, 260), (300, 330)], "2. request", 250, 320)
    d.arrow([(520, 345), (620, 300)], "3. fetch if not cached", 625, 400)
    d.arrow([(795, 250), (815, 250)])
    d.arrow([(965, 250), (985, 250)])
    d.note(40, 470, "Hosting is the server side of this picture: hardware, network, web server software and someone keeping it running.")
    return d


def hosting_types() -> D:
    d = D(540, "Shared, VPS and cloud hosting compared")
    # shared
    d.box(40, 100, 340, 300, "Shared", [], style="plain", container=True)
    for i in range(3):
        for j in range(3):
            d.parts.append(f'<rect x="{70 + j * 100}" y="{160 + i * 70}" width="80" height="50" rx="6" fill="#fff" stroke="{RULE}"/>')
            d.text(110 + j * 100, 190 + i * 70, f"site {i * 3 + j + 1}", size=13, color=MUTED, anchor="middle")
    d.note(210, 435, "many sites, one server, shared CPU", anchor="middle")
    # vps
    d.box(430, 100, 340, 300, "VPS", [], style="blue", container=True)
    for i in range(3):
        d.parts.append(f'<rect x="{460 + i * 100}" y="{160}" width="80" height="190" rx="8" fill="#fff" stroke="{BLUE}"/>')
        d.text(500 + i * 100, 260, f"VM {i + 1}", size=14, anchor="middle")
    d.note(600, 435, "virtual slices with guaranteed resources", anchor="middle")
    # cloud
    d.box(820, 100, 340, 300, "Cloud", [], style="teal", container=True)
    d.parts.append(f'<rect x="{860}" y="{155}" width="260" height="50" rx="8" fill="#fff" stroke="{TEAL}"/>')
    d.text(990, 186, "load balancer", size=14, anchor="middle")
    for i in range(3):
        d.parts.append(f'<rect x="{860 + i * 90}" y="{250}" width="80" height="60" rx="8" fill="#fff" stroke="{TEAL}"/>')
        d.text(900 + i * 90, 285, f"server", size=13, anchor="middle")
        d.arrow([(990, 205), (900 + i * 90, 250)])
    d.parts.append(f'<rect x="{900}" y="{335}" width="180" height="40" rx="8" fill="#fff" stroke="{TEAL}"/>')
    d.text(990, 361, "managed database", size=13, anchor="middle")
    d.note(990, 435, "pay for what you use, scale out", anchor="middle")
    d.note(40, 500, "Managed hosting runs on any of these: the provider operates the servers and you deploy the site.")
    return d


def choose_hosting() -> D:
    d = D(560, "Choosing hosting for your first website")
    d.diamond(600, 140, 420, 110, ["What are you building?"])
    opts = [
        (40, "An online store", "a hosted store platform"),
        (330, "A WordPress site", "shared or managed WordPress"),
        (620, "A static site", "GitHub Pages, Netlify, Vercel"),
        (910, "A custom app", "VPS or app platform"),
    ]
    for x, t, s in opts:
        d.box(x, 300, 250, 110, t, [s], style="teal")
        d.arrow([(600, 195), (x + 125, 300)])
    d.note(600, 470, "Then check renewal price, backups, free SSL, server location and support before you buy.", anchor="middle")
    return d


DIAGRAMS = {
    "how-to-find-where-a-website-is-hosted": find_host,
    "website-behind-cloudflare-find-real-host": cloudflare,
    "find-who-hosts-your-own-website": own_host,
    "domain-registrar-vs-web-host-vs-dns-provider": roles,
    "what-is-an-asn-and-ip-owner": asn,
    "how-to-tell-what-cms-a-website-uses": cms,
    "dns-records-explained": dns_resolution,
    "how-to-move-a-website-to-a-new-host": migration,
    "what-is-web-hosting": hosting_request,
    "shared-vs-vps-vs-cloud-hosting": hosting_types,
    "best-web-hosting-for-beginners": choose_hosting,
}


def main() -> None:
    fonts = Path(sys.argv[sys.argv.index("--fonts") + 1]) if "--fonts" in sys.argv else None
    face = ""
    if fonts:
        for weight in (600, 700):
            f = fonts / f"space-grotesk-latin-{weight}-normal.woff2"
            if f.exists():
                b64 = base64.b64encode(f.read_bytes()).decode()
                face += f"@font-face{{font-family:'Space Grotesk';font-weight:{weight};src:url(data:font/woff2;base64,{b64}) format('woff2');}}"
    OUT.mkdir(parents=True, exist_ok=True)
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": W, "height": 800}, device_scale_factor=1.25)
        for slug, fn in DIAGRAMS.items():
            dg = fn()
            svg = dg.svg()
            page.set_viewport_size({"width": W, "height": dg.h})
            page.set_content(f"<html><head><style>{face}html,body{{margin:0}}</style></head><body>{svg}</body></html>")
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(150)
            png = OUT / f"{slug}.png"
            page.screenshot(path=str(png), clip={"x": 0, "y": 0, "width": W, "height": dg.h})
            # Lossless WebP: much smaller than PNG for flat diagrams.
            from PIL import Image
            Image.open(png).save(OUT / f"{slug}.webp", "WEBP", lossless=True, method=6)
            png.unlink()
            print(f"{slug}: {W}x{dg.h}")
        browser.close()


if __name__ == "__main__":
    main()
