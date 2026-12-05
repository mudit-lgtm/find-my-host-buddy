// /tools hub: every tool with what it shows and the guide that explains it.
import type { RouteContent } from "@/lib/seo/keywordMap";
import { CONTENT_DATE } from "./providers";

const TOOLS: { name: string; href: string; what: string; guide?: { label: string; href: string } }[] = [
  { name: "Host Checker", href: "/", what: "Hosting provider, IP address, network owner (ASN) and server location for any domain.", guide: { label: "How to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" } },
  { name: "DNS Lookup", href: "/tools/dns-lookup", what: "A, AAAA, CNAME, MX, NS and TXT records, fetched live.", guide: { label: "DNS records explained", href: "/guides/dns-records-explained" } },
  { name: "WHOIS Lookup", href: "/tools/whois-lookup", what: "Registrar, creation and expiry dates and domain age from RDAP registry data.", guide: { label: "Registrar vs host vs DNS provider", href: "/guides/domain-registrar-vs-web-host-vs-dns-provider" } },
  { name: "IP Checker", href: "/tools/ip-checker", what: "Your public IP, plus network owner, ASN, location and reverse DNS for any IP or domain.", guide: { label: "What is an ASN?", href: "/guides/what-is-an-asn-and-ip-owner" } },
  { name: "Reverse IP Lookup", href: "/tools/reverse-ip-lookup", what: "The PTR record and other domains seen on the same IP address.", guide: { label: "Find the real host behind Cloudflare", href: "/guides/website-behind-cloudflare-find-real-host" } },
  { name: "SSL Checker", href: "/tools/ssl-checker", what: "Whether HTTPS works, plus certificate issuer, dates, days to expiry and covered hostnames.", guide: { label: "Move a website without downtime", href: "/guides/how-to-move-a-website-to-a-new-host" } },
  { name: "HTTP Header Checker", href: "/tools/http-headers", what: "Status code, server, CDN and security headers, with a security grade.", guide: { label: "Find the real host behind Cloudflare", href: "/guides/website-behind-cloudflare-find-real-host" } },
  { name: "CMS Detector", href: "/tools/cms-detector", what: "WordPress, Shopify, Wix and other platforms, frameworks, CDNs and analytics.", guide: { label: "What CMS is this site using?", href: "/guides/how-to-tell-what-cms-a-website-uses" } },
  { name: "Website Down Checker", href: "/tools/website-down-checker", what: "Whether a site responds from our server right now, with status code and response time." },
  { name: "Port Checker", href: "/tools/port-checker", what: "A real TCP connection test: open, closed or filtered for any public host and port." },
  { name: "Domain Compare", href: "/tools/domain-compare", what: "Two domains side by side: host, IP, location, DNS, SSL and technologies.", guide: { label: "Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" } },
];

const body = `## All tools

| Tool | What it shows | Learn more |
|---|---|---|
${TOOLS.map((t) => `| [${t.name}](${t.href}) | ${t.what} | ${t.guide ? `[${t.guide.label}](${t.guide.href})` : "-"} |`).join("\n")}

## Where the data comes from

Every lookup runs live when you press the button: DNS answers from public resolvers, IP ownership and ASN data, RDAP registry records, the HTTP response the site sends, public Certificate Transparency logs for certificate details, and passive DNS data for reverse IP. Nothing is cached from an old crawl, so results reflect the site as it is now.

## Which tool should I use?

- **"Who hosts this site?"** Start with the [Host Checker](/). If it says Cloudflare or another CDN, use the [HTTP Header Checker](/tools/http-headers) and [DNS Lookup](/tools/dns-lookup) to find the real host.
- **"Is my site down for everyone?"** Use the [Website Down Checker](/tools/website-down-checker).
- **"When does my certificate expire?"** Use the [SSL Checker](/tools/ssl-checker).
- **"Is my database port exposed?"** Use the [Port Checker](/tools/port-checker) on 3306, 5432 or 27017. It should say closed or filtered.
- **"What is this site built with?"** Use the [CMS Detector](/tools/cms-detector).

To interpret a provider result, see the [hosting provider fingerprints](/hosts).`;

export const TOOLS_HUB_ROUTE: RouteContent = {
  path: "/tools",
  title: "Free Website Lookup Tools: Host, DNS, WHOIS, SSL, IP",
  description: "All Site Host Finder tools in one place: host checker, DNS, WHOIS, IP and reverse IP lookup, SSL, HTTP headers, CMS detection, port and uptime checks.",
  h1: "Free website lookup tools",
  intro: "Eleven free tools for finding out who hosts a website and how it's set up. No signup. Each tool links to a guide that explains how to read its results.",
  keywords: ["website lookup tools", "free webmaster tools"],
  body,
  sections: [],
  faqs: [],
  related: [
    { label: "Guides", href: "/guides" },
    { label: "Hosting provider fingerprints", href: "/hosts" },
  ],
  outbound: [],
  category: "guide",
  changefreq: "monthly",
  priority: "0.8",
  schemaType: "WebPage",
  datePublished: CONTENT_DATE,
  dateModified: CONTENT_DATE,
};
