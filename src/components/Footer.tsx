import { Globe } from "lucide-react";

type Link = { label: string; href: string };

const columns: { title: string; links: Link[] }[] = [
  {
    title: "Popular tools",
    links: [
      { label: "Host checker", href: "/" },
      { label: "DNS lookup", href: "/tools/dns-lookup" },
      { label: "WHOIS lookup", href: "/tools/whois-lookup" },
      { label: "IP checker", href: "/tools/ip-checker" },
      { label: "SSL checker", href: "/tools/ssl-checker" },
      { label: "CMS detector", href: "/tools/cms-detector" },
    ],
  },
  {
    title: "More tools",
    links: [
      { label: "Reverse IP lookup", href: "/tools/reverse-ip-lookup" },
      { label: "HTTP header checker", href: "/tools/http-headers" },
      { label: "Website down checker", href: "/tools/website-down-checker" },
      { label: "Port checker", href: "/tools/port-checker" },
      { label: "Domain compare", href: "/tools/domain-compare" },
      { label: "All tools", href: "/tools" },
    ],
  },
  {
    title: "Blog",
    links: [
      { label: "Find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
      { label: "Host checker says Cloudflare?", href: "/guides/website-behind-cloudflare-find-real-host" },
      { label: "Where is my website hosted?", href: "/guides/find-who-hosts-your-own-website" },
      { label: "DNS records explained", href: "/guides/dns-records-explained" },
      { label: "Move a site to a new host", href: "/guides/how-to-move-a-website-to-a-new-host" },
      { label: "All blog posts", href: "/guides" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Hosting providers", href: "/hosts" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
      { label: "Disclaimer", href: "/disclaimer" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="container max-w-6xl mx-auto px-4 pt-12 pb-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr_1fr] lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <a href="/" className="inline-flex items-center gap-2 font-display font-bold text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
                <Globe className="h-4 w-4 text-primary-foreground" />
              </span>
              Site Host Finder
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Free tools to find who hosts a website, read its DNS and check its certificate, with guides that explain the results.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              <a href="mailto:contact@sitehostfinder.online" className="text-foreground underline underline-offset-2 hover:text-primary">contact@sitehostfinder.online</a>
            </p>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="min-w-0">
              <p className="font-display text-sm font-semibold text-foreground">{col.title}</p>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-sm leading-snug text-muted-foreground hover:text-primary">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Site Host Finder. Built and maintained by{" "}
            <a href="/about" className="text-foreground underline underline-offset-2 hover:text-primary">Mudit Agarwal</a>.
          </p>
          <p className="flex flex-wrap gap-x-3 gap-y-1">
            <span>Some links to hosting providers are affiliate links. <a href="/disclaimer" className="underline hover:text-primary">Disclosure</a></span>
            <button type="button" onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))} className="underline hover:text-primary">
              Cookie settings
            </button>
          </p>
        </div>
      </div>
    </footer>
  );
}
