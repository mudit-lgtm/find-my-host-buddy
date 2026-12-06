// Single source of truth for SEO content across all routes.
// Used by: page components (titles/H1/FAQ/tables), sitemap generator, prerender script, and SEO audit.

import { ROUTE_EXTRAS } from "./toolExtras";
import { DEPTH_CONTENT } from "./depthContent";
import { GUIDE_ROUTES, GUIDES_HUB_ROUTE } from "../content/guides";
import { PROVIDER_ROUTES, HOSTS_HUB_ROUTE } from "../content/providers";
import { TOOLS_HUB_ROUTE } from "../content/tools";


export const BASE_URL = "https://sitehostfinder.online";
export const HOSTINGER_REF = "/go/hostinger"; // cloaked affiliate


export interface FAQ {
  q: string;
  a: string;
}

export interface RouteTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface RichSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface UseCase {
  title: string;
  body: string;
}

export interface Troubleshoot {
  problem: string;
  solution: string;
}

export interface CommonError {
  mistake: string;
  fix: string;
}


export interface RouteContent {
  path: string;
  title: string;          // <60c
  description: string;    // <155c
  h1: string;
  intro: string;          // AEO 40-60w intro paragraph
  keywords: string[];
  /** Snippet-ready 1-2 sentence direct answer for AEO (lifted by ChatGPT/Perplexity/Google snippet). */
  quickAnswer?: string;
  /** Single line GEO note (worldwide + US emphasis). */
  geoNote?: string;
  /** Scannable bullets summarising what the page covers. */
  keyPoints?: string[];
  /** 3-5 AEO key takeaways rendered directly under the hero. */
  keyTakeaways?: string[];
  /** Common mistakes + fixes (rendered as a definition list). */
  commonErrors?: CommonError[];
  /** Closing "final summary" paragraph. */
  summary?: string;

  sections: RichSection[];
  tables?: RouteTable[];
  /** Long-form real-world scenarios. */
  useCases?: UseCase[];
  /** Common problems + fixes. */
  troubleshooting?: Troubleshoot[];
  faqs: FAQ[];
  related: { label: string; href: string }[];
  outbound: { label: string; href: string; rel?: string }[];
  category: "tool" | "guide" | "policy" | "home";
  changefreq: "weekly" | "monthly" | "yearly";
  priority: string;
  schemaType?: "WebApplication" | "Article" | "HowTo" | "WebPage";
  /** Lead image (first figure in the body) for Article schema. */
  image?: { src: string; width: number; height: number; alt: string };
  /** Long-form Markdown body (guides, provider pages). Rendered by GuidePage. */
  body?: string;
  /** ISO dates for Article schema and the visible byline. */
  datePublished?: string;
  dateModified?: string;
  /** Breadcrumb section for article-style pages. */
  section?: "guides" | "hosts";
  /** Show the (disclosed) affiliate box on this article. */
  affiliate?: boolean;
  /** When true: emit noindex,follow and exclude from sitemap and navigation. Page stays accessible. */
  noindex?: boolean;
  toolComponent?:
    | "Hosting"          // master hosting checker (SearchBar -> /results)
    | "DnsLookup"
    | "IpChecker"
    | "IsItUp"
    | "PortChecker"
    | "DomainCompare"
    | "WhoisLookup"
    | "SslChecker"
    | "HttpHeaders"
    | "ReverseIpLookup"
    | "CmsDetector";
}

// Outbound authority links (reused)
const ICANN = { label: "ICANN — Domain Registration", href: "https://www.icann.org", rel: "noopener noreferrer" };
const IANA = { label: "IANA — Root Zone Database", href: "https://www.iana.org/domains/root/db", rel: "noopener noreferrer" };
const CLOUDFLARE_DNS = { label: "Cloudflare — What is DNS?", href: "https://www.cloudflare.com/learning/dns/what-is-dns/", rel: "noopener noreferrer" };
const CLOUDFLARE_HOST = { label: "Cloudflare — What is web hosting?", href: "https://www.cloudflare.com/learning/cdn/glossary/origin-server/", rel: "noopener noreferrer" };
const MDN_HTTP = { label: "MDN — HTTP overview", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview", rel: "noopener noreferrer" };
const MDN_HEADERS = { label: "MDN — HTTP headers", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers", rel: "noopener noreferrer" };
const HOSTINGER = { label: "Hostinger hosting (affiliate link)", href: HOSTINGER_REF, rel: "nofollow sponsored noopener noreferrer" };
const LETSENCRYPT = { label: "Let's Encrypt — Free SSL", href: "https://letsencrypt.org/", rel: "noopener noreferrer" };
const SSL_LABS = { label: "SSL Labs — Server Test", href: "https://www.ssllabs.com/ssltest/", rel: "noopener noreferrer" };

// ---------- HOME (master Host Checker absorbs all hosting-* intents) ----------

export const HOME_ROUTE: RouteContent = {
  path: "/",
  title: "Check Host: Website Hosting Checker & Provider Lookup",
  description: "Free website hosting checker. Enter any domain to see its hosting provider, IP address, server location and ASN in seconds. No signup.",
  h1: "Website Hosting Checker: Find Who Hosts Any Domain",
  intro: "Check a website’s hosting provider from its domain. Results show the public IP address, network owner and server location. Websites behind a CDN may show the CDN instead of the origin host.",
  keywords: [
    "check host", "host checker", "hostchecker", "checkhost", "check-host",
    "website hosting checker", "who hosts this website", "where is a website hosted",
    "host finder", "web host checker", "hosting provider lookup",
  ],
  sections: [],
  faqs: [
    { q: "How do I check who hosts a website?", a: "Type the domain into the checker above and press Check Host. We find the server's IP address and the network that owns it (its ASN), then match that against known hosting providers, CDNs and website platforms. The result appears in a few seconds." },
    { q: "Can I find the host of a site behind Cloudflare?", a: "The result shows Cloudflare because its proxy answers all traffic and hides the origin server by design. The full report's mail and verification records often hint at the real hosting company." },
    { q: "Is this website hosting checker free?", a: "Yes. It's free with no signup or API key. There's a fair-use limit of about 30 lookups a minute to keep it fast for everyone." },
    { q: "How accurate is the host lookup?", a: "Very accurate for sites not behind a CDN, since we use live resolution and IP ownership data. CDN-fronted sites report the CDN itself, because the origin is intentionally hidden." },
    { q: "Is the domain registrar the same as the web host?", a: "Not necessarily. The registrar is where the domain name was bought; the host runs the server the website lives on. Many sites register a domain at one company and host at another, so use the WHOIS lookup for the registrar and this checker for the host." },
    { q: "Why is the server in a different country from the company?", a: "Big sites serve visitors from data centres near them, and cloud providers have regions worldwide. The location shown is where the IP address you were given is based, which can change depending on where you look it up from." },
    { q: "Can I find out who owns a website?", a: "Often not directly. Most domains use WHOIS privacy, so the owner's name is hidden. The WHOIS lookup shows the registrar, dates and any public details; the site's own About or Contact page is usually the best source." },
    { q: "Does checking a site's host alert the owner?", a: "No notification is sent. A lookup reads public DNS and IP records and makes one ordinary request to the site, which appears in its server logs like any other visit." },
  ],
  related: [
    { label: "CMS detector", href: "/tools/cms-detector" },
    { label: "IP host checker", href: "/tools/ip-checker" },
    { label: "WHOIS domain lookup", href: "/tools/whois-lookup" },
    { label: "Reverse IP lookup", href: "/tools/reverse-ip-lookup" },
    { label: "SSL certificate checker", href: "/tools/ssl-checker" },
    { label: "HTTP header checker", href: "/tools/http-headers" },
    { label: "DNS lookup", href: "/tools/dns-lookup" },
    { label: "Port checker", href: "/tools/port-checker" },
    { label: "Compare two domains", href: "/tools/domain-compare" },
  ],
  outbound: [],
  category: "home",
  changefreq: "weekly",
  priority: "1.0",
  schemaType: "WebApplication",
  toolComponent: "Hosting",
};

// ---------- TOOLS (distinct intent + distinct widget) ----------

const baseRelatedTools = [
  { label: "Host Checker (home)", href: "/" },
  { label: "DNS Lookup", href: "/tools/dns-lookup" },
  { label: "WHOIS Lookup", href: "/tools/whois-lookup" },
  { label: "IP Checker", href: "/tools/ip-checker" },
  { label: "SSL Checker", href: "/tools/ssl-checker" },
  { label: "HTTP Headers", href: "/tools/http-headers" },
  { label: "Reverse IP Lookup", href: "/tools/reverse-ip-lookup" },
  { label: "CMS Detector", href: "/tools/cms-detector" },
  { label: "Is It Up or Down", href: "/tools/website-down-checker" },
  { label: "Port Checker", href: "/tools/port-checker" },
  { label: "Domain Compare", href: "/tools/domain-compare" },
];

// Contextual guide links per tool page (crawl paths + topical relevance).
const TOOL_GUIDE_LINKS: Record<string, { label: string; href: string }[]> = {
  "/tools/dns-lookup": [
    { label: "Guide: How to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
    { label: "Guide: What is web hosting?", href: "/guides/what-is-web-hosting" },
  ],
  "/tools/whois-lookup": [
    { label: "Guide: How to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
  ],
  "/tools/ip-checker": [
    { label: "Guide: How to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
    { label: "Guide: Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" },
  ],
  "/tools/reverse-ip-lookup": [
    { label: "Guide: Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" },
  ],
  "/tools/ssl-checker": [
    { label: "Guide: What is web hosting?", href: "/guides/what-is-web-hosting" },
  ],
  "/tools/http-headers": [
    { label: "Guide: How to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
  ],
  "/tools/cms-detector": [
    { label: "Guide: What is web hosting?", href: "/guides/what-is-web-hosting" },
    { label: "Guide: Best web hosting for beginners", href: "/guides/best-web-hosting-for-beginners" },
  ],
  "/tools/website-down-checker": [
    { label: "Guide: Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" },
  ],
  "/tools/port-checker": [
    { label: "Guide: Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" },
  ],
  "/tools/domain-compare": [
    { label: "Guide: Best web hosting for beginners", href: "/guides/best-web-hosting-for-beginners" },
  ],
};

const related = (excludePath: string) => [
  ...baseRelatedTools.filter((t) => t.href !== excludePath).slice(0, 4),
  ...(TOOL_GUIDE_LINKS[excludePath] || []),
];

export const TOOL_ROUTES: RouteContent[] = [
  {
    path: "/tools/dns-lookup",
    title: "DNS Lookup Tool – Check A, MX, NS, TXT Records Free",
    description: "Free DNS lookup tool. Check A, MX, NS, TXT, and CNAME records for any domain instantly — no signup needed.",

    h1: "DNS Lookup — Free DNS Records Checker",
    intro: "Look up DNS records for any domain in real time. Our free DNS lookup returns A, AAAA, MX, NS, TXT, and CNAME records — essential for debugging email, verifying nameserver changes, confirming DNS propagation worldwide, and auditing how a domain is wired up.",
    keywords: ["dns lookup", "dns records", "nameserver lookup", "mx record check", "txt record lookup", "cname lookup", "dns hosting checker"],
    sections: [
      { heading: "What a DNS lookup returns", body: "A DNS lookup queries authoritative nameservers to retrieve a domain's records. A records map to IPv4, AAAA to IPv6, MX to mail servers, NS to nameservers, TXT to verification strings (SPF, DKIM, DMARC), and CNAME to aliases. Our tool returns every common type in one query." },
      { heading: "When to use a DNS lookup tool", body: "After moving hosts (verify propagation), debugging email delivery (check MX, SPF, DKIM, DMARC), setting up Google Workspace or Microsoft 365 (validate TXT verification), or auditing whether DNS changes have rolled out to public resolvers globally." },
      { heading: "DNS lookup vs nslookup vs dig", body: "nslookup and dig are command-line tools shipped with most operating systems. Our web DNS lookup returns the same data with a friendlier UI, queries multiple record types in one shot, and shows propagation hints — no terminal required." },
    ],
    tables: [
      {
        caption: "DNS record types our DNS lookup tool resolves",
        headers: ["Record type", "What it stores", "Common use"],
        rows: [
          ["A", "IPv4 address", "Maps domain to a server"],
          ["AAAA", "IPv6 address", "Modern IPv6 routing"],
          ["MX", "Mail server hostname + priority", "Email delivery routing"],
          ["NS", "Nameserver hostname", "Delegation to DNS provider"],
          ["TXT", "Arbitrary text", "SPF, DKIM, DMARC, verification"],
          ["CNAME", "Alias to another hostname", "Subdomain pointing to a CDN"],
          ["SOA", "Zone authority data", "Primary nameserver & refresh"],
          ["PTR", "Reverse DNS", "IP-to-hostname mapping"],
        ],
      },
    ],
    faqs: [
      { q: "What does a DNS lookup return?", a: "A, AAAA, MX, NS, TXT, and CNAME records for the queried domain — typically in under a second." },
      { q: "Is the DNS lookup tool free?", a: "Yes — free, unlimited queries, no signup." },
      { q: "How long does DNS propagation take?", a: "Typically 1–48 hours depending on the record's TTL. Use this DNS lookup tool to verify when changes have propagated to public resolvers worldwide." },
      { q: "Can I check MX records with this DNS lookup?", a: "Yes — MX records are part of the standard output along with priority and target mail server." },
      { q: "How is DNS lookup different from WHOIS lookup?", a: "DNS lookup reads live records served by nameservers. WHOIS reads registration records held by the registrar. Run our WHOIS lookup for ownership data." },
    ],
    related: related("/tools/dns-lookup"),
    outbound: [CLOUDFLARE_DNS, IANA, HOSTINGER],
    category: "tool",
    changefreq: "weekly",
    priority: "0.9",
    schemaType: "WebApplication",
    toolComponent: "DnsLookup",
  },
  {
    path: "/tools/whois-lookup",
    title: "Whois Lookup – Check Domain Registration & Ownership",
    description: "Free whois lookup tool. Check domain registration date, registrar, expiry, and hosting details for any domain.",

    h1: "WHOIS Lookup — Free Domain WHOIS & Owner Checker",
    intro: "Look up WHOIS records for any domain — registrar, registration date, expiry date, domain age, nameservers, and (when not privacy-protected) the registered owner. Free, instant, unlimited, and works on every public TLD.",
    keywords: ["whois lookup", "domain whois", "who owns this domain", "domain registration lookup", "domain age checker", "registrar lookup"],
    sections: [
      { heading: "What is WHOIS?", body: "WHOIS is a public protocol that returns the registration record of a domain. Records are stored by the domain's registrar and are governed by ICANN. WHOIS data tells you who registered a domain, when it was first registered, when it expires, who manages DNS, and how to contact the owner." },
      { heading: "Why run a WHOIS lookup", body: "Verify domain availability before purchase, confirm a domain's age for SEO valuation, identify the registrar before transferring, see contact details for outreach, or check expiry to spot a domain that may soon become available." },
      { heading: "Privacy protection & GDPR", body: "Since GDPR (2018), most registrars mask personal contact details for European registrants. You will see the registrar's privacy-proxy email instead of the real owner. Corporate domains often still show full contact data." },
    ],
    tables: [
      {
        caption: "Key WHOIS fields and what they mean",
        headers: ["Field", "Meaning"],
        rows: [
          ["Registrar", "Company that sold the domain"],
          ["Created", "First registration date (= domain age start)"],
          ["Updated", "Last modification of the WHOIS record"],
          ["Expires", "When the registration lapses if not renewed"],
          ["Status", "EPP status codes (clientTransferProhibited, etc.)"],
          ["Nameservers", "DNS provider currently serving the domain"],
          ["Registrant", "Owner — often masked by WHOIS privacy"],
        ],
      },
    ],
    faqs: [
      { q: "How do I find who owns a domain?", a: "Run a WHOIS lookup above. If WHOIS privacy is enabled you will see the proxy contact; otherwise the real registrant name, email, and address appear." },
      { q: "What is domain age and how does WHOIS reveal it?", a: "Domain age is the time since the WHOIS Created date. Older domains tend to carry more SEO trust." },
      { q: "Is WHOIS lookup free here?", a: "Yes — free, unlimited, and works on every public TLD that exposes WHOIS data." },
      { q: "Why does WHOIS show a privacy proxy instead of the owner?", a: "Most registrars enable WHOIS privacy by default to comply with GDPR. You can still email the privacy proxy and it will forward to the real owner." },
      { q: "How does WHOIS lookup differ from DNS lookup?", a: "DNS lookup reads live records served by nameservers (A, MX, TXT, etc.). WHOIS reads registration metadata held by the registrar (owner, expiry, registrar)." },
    ],
    related: related("/tools/whois-lookup"),
    outbound: [ICANN, IANA, HOSTINGER],
    category: "tool",
    changefreq: "weekly",
    priority: "0.9",
    schemaType: "WebApplication",
    toolComponent: "WhoisLookup",
  },
  {
    path: "/tools/ip-checker",
    title: "IP Checker – Find a Website's IP Address Instantly",
    description: "Check any website's IP address in seconds. Free IP checker tool — see IPv4/IPv6 address, hosting provider, and server location.",

    h1: "IP Checker — What's My IP & IP Host Lookup",
    intro: "Our free IP checker shows your public IPv4 address instantly, plus lets you look up any IP's hosting provider, ASN, and geographic location. Useful for VPN verification, firewall whitelists, network troubleshooting, and answering 'what is my IP' or 'ip host checker' queries.",
    keywords: ["what is my ip", "ip address lookup", "ip checker", "ip host checker", "find ip host", "ipv4 lookup", "ipv6 lookup"],
    sections: [
      { heading: "What is an IP checker?", body: "An IP checker displays your public IP address — what websites and servers see — and lets you inspect any IPv4 or IPv6 address to reveal its owning organisation, hosting company, country, and city." },
      { heading: "Public vs private IP", body: "Your private IP (192.168.x.x or 10.x.x.x) is only visible inside your local network. Your public IP is what every website sees — assigned by your ISP, and what we display at the top of this page." },
      { heading: "IP host checker for domains", body: "Enter a domain instead of an IP and the same engine resolves it to a server IP, then identifies the hosting company. The same lookup powers our main host checker on the home page." },
    ],
    tables: [
      {
        caption: "Common IP-checker use cases",
        headers: ["Use case", "Why your IP matters"],
        rows: [
          ["Firewall whitelisting", "Allow your office IP into a private system"],
          ["VPN verification", "Confirm your VPN exit node is masking your real IP"],
          ["Remote access setup", "Share your home IP for SSH or RDP"],
          ["Geo-region checks", "See what country a service thinks you are in"],
          ["IP reputation", "Spot if your IP is on a spam blocklist"],
        ],
      },
    ],
    faqs: [
      { q: "What is my IP address?", a: "Your public IPv4 appears on this page automatically. It's what websites and servers see when you connect to them." },
      { q: "How does an IP host checker work?", a: "It queries regional registry databases (ARIN, RIPE, APNIC, LACNIC, AFRINIC) to find the owning organisation of an IP, then matches that against known hosting providers." },
      { q: "Is the IP check tool free?", a: "Yes — free with unlimited queries, no signup required." },
      { q: "Can I find the IP host of any website?", a: "Yes — enter the domain or IP and the tool returns the hosting provider, city, country, and ASN." },
      { q: "Why does my IP change?", a: "Most home ISPs assign dynamic IPs that rotate when your router restarts. Business connections usually get static IPs." },
    ],
    related: related("/tools/ip-checker"),
    outbound: [{ label: "ARIN — Regional Internet Registry", href: "https://www.arin.net/", rel: "noopener noreferrer" }, CLOUDFLARE_HOST, HOSTINGER],
    category: "tool",
    changefreq: "weekly",
    priority: "0.9",
    schemaType: "WebApplication",
    toolComponent: "IpChecker",
  },
  {
    path: "/tools/reverse-ip-lookup",
    title: "Reverse IP Lookup – Find Domains on the Same Server",
    description: "Free reverse IP lookup tool. Find other domains hosted on the same IP address or server.",

    h1: "Reverse IP Lookup — Sites Hosted on the Same Server",
    intro: "Run a reverse IP lookup to see every domain that resolves to a given IP address. Useful for spotting shared-hosting neighbours, mapping a hosting account, hunting for related sites, or qualifying server quality before you migrate.",
    keywords: ["reverse ip lookup", "sites on same server", "shared hosting lookup", "domains on ip", "reverse dns"],
    sections: [
      { heading: "What reverse IP lookup means", body: "A reverse IP lookup takes an IPv4 or IPv6 address and returns the list of domain names that resolve to it. Common when many sites share a shared-hosting server, when researching a competitor's infrastructure, or when triaging an abuse complaint." },
      { heading: "Why share an IP?", body: "Cheap shared hosting puts hundreds of sites on one IP to cut costs. Cloud and managed hosting usually give each site its own dedicated IP, which is better for SEO, deliverability, and security isolation." },
      { heading: "When reverse IP returns nothing", body: "If the IP belongs to a large CDN (Cloudflare, Fastly) the reverse lookup either fails or returns the CDN's generic hostname. Origin sites behind a CDN are hidden by design." },
    ],
    tables: [
      {
        caption: "What reverse IP tells you about a host",
        headers: ["Sites on IP", "Likely hosting type", "Implication"],
        rows: [
          ["1", "Dedicated IP / VPS / Cloud", "Clean SEO neighbourhood"],
          ["2–50", "Small shared plan", "Usually fine for SMB sites"],
          ["50–500", "Cheap shared hosting", "Watch for noisy neighbours"],
          ["500+", "Overloaded shared / parking", "Consider migrating"],
        ],
      },
    ],
    faqs: [
      { q: "Is reverse IP lookup free here?", a: "Yes — free, unlimited, no signup." },
      { q: "Does shared hosting hurt SEO?", a: "Modern Google does not penalise shared IPs by default, but spammy neighbours can drag down a server's overall reputation for email and security signals." },
      { q: "Why does reverse IP return only Cloudflare?", a: "When a site sits behind Cloudflare its real origin IP is hidden. Reverse lookup on the Cloudflare edge IP returns Cloudflare-owned hostnames only." },
      { q: "How do I find sites on the same hosting account?", a: "Reverse IP lookup is the closest proxy. For a definitive answer you need access to the hosting control panel." },
    ],
    related: related("/tools/reverse-ip-lookup"),
    outbound: [{ label: "ARIN — Regional Internet Registry", href: "https://www.arin.net/", rel: "noopener noreferrer" }, HOSTINGER],
    category: "tool",
    changefreq: "weekly",
    priority: "0.8",
    schemaType: "WebApplication",
    toolComponent: "ReverseIpLookup",
  },
  {
    path: "/tools/ssl-checker",
    title: "SSL Checker – Verify SSL Certificate & Expiry Date Free",
    description: "Check any website's SSL certificate — validity, issuer, and expiry date. Free SSL checker tool, instant results.",

    h1: "SSL Checker — Free HTTPS Certificate Inspector",
    intro: "Verify any website's SSL/TLS certificate in seconds. Our free SSL checker shows the issuer, validity dates, subject and SAN domains, key strength, chain of trust, and supported TLS versions — useful for confirming an HTTPS rollout, debugging certificate errors, and spotting weak crypto.",
    keywords: ["ssl checker", "check ssl certificate", "https checker", "tls checker", "ssl certificate lookup"],
    sections: [
      { heading: "What an SSL checker reveals", body: "Issuer (Let's Encrypt, DigiCert, Sectigo, Google Trust Services), validity window, common name, all SAN entries, signature algorithm, key size, and the full intermediate chain. We also report the highest TLS version the server negotiates." },
      { heading: "Why your SSL might fail in browsers", body: "Expired certificate, missing intermediate, wrong common name, self-signed cert, mixed-content warnings, or unsupported TLS version (browsers now drop TLS 1.0 and 1.1). Each shows up as a specific error in this checker." },
      { heading: "SSL grade vs SSL checker", body: "Our checker reports the facts of the certificate. SSL Labs goes further and gives an overall A–F grade including cipher suites and protocol downgrades. Use both." },
    ],
    tables: [
      {
        caption: "TLS versions and current browser support",
        headers: ["Version", "Status", "Recommendation"],
        rows: [
          ["TLS 1.3", "Modern, fastest", "Required for new deployments"],
          ["TLS 1.2", "Widely supported", "Keep enabled as a fallback"],
          ["TLS 1.1", "Deprecated", "Disable — blocked by major browsers"],
          ["TLS 1.0", "Insecure", "Disable — known POODLE/BEAST issues"],
          ["SSL 3.0", "Broken", "Must be disabled"],
        ],
      },
    ],
    faqs: [
      { q: "Is the SSL checker free?", a: "Yes — free, unlimited, no signup." },
      { q: "How do I check if my SSL certificate is valid?", a: "Enter your domain above. We connect over HTTPS and report issuer, expiry, chain, and TLS version." },
      { q: "Can I check SSL for any port?", a: "Default is 443. Many services (SMTPS 465, IMAPS 993, custom) also serve TLS — supply a port if needed." },
      { q: "Why does my certificate say 'not trusted'?", a: "Usually a missing intermediate. Re-install the full chain bundle from your CA — Let's Encrypt's fullchain.pem is the canonical example." },
      { q: "How often should I renew SSL?", a: "Let's Encrypt expires every 90 days and most clients renew automatically at day 60. Commercial certs typically run 1 year." },
    ],
    related: related("/tools/ssl-checker"),
    outbound: [LETSENCRYPT, SSL_LABS, HOSTINGER],
    category: "tool",
    changefreq: "weekly",
    priority: "0.9",
    schemaType: "WebApplication",
    toolComponent: "SslChecker",
  },
  {
    path: "/tools/http-headers",
    title: "HTTP Header Checker – View Website Response Headers",
    description: "Check the HTTP response headers of any website — status code, server, caching, and security headers.",

    h1: "HTTP Header Checker — Inspect Response Headers",
    intro: "Inspect the HTTP response headers of any URL in real time. Our free HTTP header checker shows the status code, server banner, content type, cache policy, security headers (HSTS, CSP, X-Frame-Options), redirect chain, and cookies — essential for debugging caching, SEO, and security configuration.",
    keywords: ["http header checker", "response headers", "http status code checker", "redirect checker", "security headers"],
    sections: [
      { heading: "What HTTP headers reveal", body: "Server software (Nginx, Apache, LiteSpeed, Cloudflare), CDN in use, cache directives, content-type, compression (gzip, br), cookies, HSTS, CSP, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy. Together they paint a complete picture of how a server responds." },
      { heading: "Why check security headers", body: "Missing HSTS leaves users vulnerable to TLS downgrade. Missing CSP enables XSS. Missing X-Frame-Options allows clickjacking. Mozilla Observatory grades security headers; our checker is the quickest way to spot what is missing." },
      { heading: "Redirect chains and SEO", body: "Each 301 hop loses a tiny amount of link equity and adds latency. Check that your domain redirects in a single hop (apex → www → https, ideally combined) and that no temporary 302 sits where a 301 should be." },
    ],
    tables: [
      {
        caption: "Security headers worth setting on every site",
        headers: ["Header", "Purpose", "Recommended value"],
        rows: [
          ["Strict-Transport-Security", "Force HTTPS", "max-age=31536000; includeSubDomains"],
          ["Content-Security-Policy", "Block XSS", "Strict source allow-lists"],
          ["X-Frame-Options", "Prevent clickjacking", "DENY or SAMEORIGIN"],
          ["X-Content-Type-Options", "Stop MIME sniffing", "nosniff"],
          ["Referrer-Policy", "Limit referrer leakage", "strict-origin-when-cross-origin"],
          ["Permissions-Policy", "Restrict APIs", "camera=(), microphone=()"],
        ],
      },
    ],
    faqs: [
      { q: "What does the HTTP header checker show?", a: "Status code, all response headers, redirect chain, cookies, and a summary of present/missing security headers." },
      { q: "Why is my redirect doing two hops?", a: "Usually because the apex redirects to www first, then to HTTPS. Configure both at once at the edge to keep it a single 301." },
      { q: "How do I add HSTS?", a: "Set the Strict-Transport-Security header at your web server or CDN. Start with a low max-age and raise it once stable." },
      { q: "Is the HTTP header tool free?", a: "Yes — free, unlimited, no signup." },
    ],
    related: related("/tools/http-headers"),
    outbound: [MDN_HEADERS, MDN_HTTP, HOSTINGER],
    category: "tool",
    changefreq: "weekly",
    priority: "0.8",
    schemaType: "WebApplication",
    toolComponent: "HttpHeaders",
  },
  {
    path: "/tools/cms-detector",
    title: "CMS Detector – Instantly Find What CMS a Website Uses",
    description: "Find out what CMS any website runs on — WordPress, Shopify, Wix, and more. Free CMS detector & checker tool, results in seconds.",

    h1: "CMS Detector — What CMS Is This Website Using?",
    intro: "Free CMS detector and CMS checker — paste any URL to instantly detect what CMS, e-commerce platform, or website builder a site is using. Identifies WordPress, Shopify, Wix, Webflow, Squarespace, Drupal, Joomla, Ghost, Magento, BigCommerce and 50+ other platforms by inspecting HTML markup, HTTP headers, asset paths, cookies, and meta tags.",
    keywords: [
      "cms detector", "cms checker", "check cms", "cms check", "detect cms", "cms finder",
      "what cms is this", "what cms is this site using", "what cms is this website using",
      "what cms is a site using", "what cms is a website using", "what cms website is using",
      "what cms is site using", "what cms does this site use", "what cms does a site use",
      "what cms is used by a website", "what cms used for the site", "which cms",
      "website cms checker", "cms detect", "check cms of website", "check cms system",
      "what is my cms", "detect wordpress", "detect shopify", "website builder detector",
      "what platform is this site built with",
    ],
    quickAnswer: "Paste any URL above — our free CMS detector instantly tells you what CMS the website is using (WordPress, Shopify, Wix, Webflow, Drupal, Ghost and 50+ more) by inspecting HTML, headers, asset paths, and meta tags.",
    keyPoints: [
      "Detect WordPress, Shopify, Wix, Webflow, Squarespace, Drupal, Ghost & more",
      "Works on any public website — no signup, unlimited checks",
      "Returns primary CMS + secondary signals (theme, framework, hosting)",
      "Free alternative to BuiltWith, Wappalyzer & WhatCMS",
    ],
    sections: [
      { heading: "What is a CMS detector?", body: "A CMS detector (also called a CMS checker or 'what CMS is this' tool) inspects a website's public HTML, HTTP response headers, JavaScript bundles, asset paths, and cookies to identify the content management system powering the site. It answers questions like 'what CMS is this site using' or 'what CMS does a website use' in under 2 seconds — no installation required.", bullets: [
        "Reads the raw HTML — no scraping of admin pages",
        "Combines 30+ signals for a high-confidence verdict",
        "Detects CMS, e-commerce platform, website builder, or static-site generator",
      ]},
      { heading: "How CMS detection works", body: "Each platform leaves fingerprints. WordPress drops /wp-content/ and /wp-includes/ in asset URLs. Shopify exposes a cdn.shopify.com asset domain and Shopify.theme JavaScript object. Webflow ships a w-* class prefix and webflow.com badge. Wix uses a parastorage.com CDN and X-Wix-Request-Id header. Squarespace serves static1.squarespace.com assets. Ghost serves a generator meta tag. Drupal exposes an X-Generator header. Combined, these signals give a high-confidence answer about what CMS a website is using." },
      { heading: "Why detect a competitor's CMS", body: "Knowing the CMS behind a site helps you choose the right tech for a similar project, qualify an agency lead by CMS expertise, plan a CMS migration, estimate build and licensing cost, recruit developers with the right skillset, or perform competitive research on a market." },
      { heading: "CMS detector vs Wappalyzer vs BuiltWith", body: "Wappalyzer and BuiltWith are paid SaaS tools that bundle CMS detection with broader tech-stack profiling. Our free CMS detector focuses on the single question 'what CMS is this website using' and returns an answer instantly without signup, paywall, or API limit. For a one-off check or quick competitor lookup it's faster and free." },
      { heading: "Limits of CMS detection", body: "Headless setups (Next.js + Sanity, Astro + Strapi) often only expose the frontend framework — the headless CMS backend is rarely fingerprintable from the public HTML. Heavy theme customisation can strip default markers. Aggressive caching or a CDN reverse-proxy can hide response headers. In those edge cases we report the most likely platform plus the secondary signals we found." },
    ],
    tables: [
      {
        caption: "Popular platforms our CMS checker recognises",
        headers: ["Platform", "Primary signal", "Category"],
        rows: [
          ["WordPress", "/wp-content/ asset path", "CMS"],
          ["Shopify", "cdn.shopify.com", "E-commerce"],
          ["Wix", "static.wixstatic.com", "Website builder"],
          ["Squarespace", "static1.squarespace.com", "Website builder"],
          ["Webflow", "w-* class prefix", "Website builder"],
          ["Ghost", "generator meta tag", "CMS / blog"],
          ["Drupal", "X-Generator: Drupal header", "CMS"],
          ["Joomla", "/media/jui/ asset path", "CMS"],
          ["Magento", "Mage.Cookies cookie", "E-commerce"],
          ["BigCommerce", "cdn.bigcommerce.com", "E-commerce"],
          ["HubSpot CMS", "hs-scripts.com", "CMS / marketing"],
          ["Framer", "framerusercontent.com", "Website builder"],
        ],
      },
    ],
    useCases: [
      { title: "Competitor research", body: "Identify what CMS competitors run before pitching a redesign or migration." },
      { title: "Agency sales", body: "Qualify inbound leads by detecting their current CMS in one click." },
      { title: "Hiring", body: "Confirm a portfolio site really is built on the CMS the candidate claims." },
      { title: "Migration planning", body: "Audit a list of sites to plan a CMS-to-CMS migration cost estimate." },
    ],
    faqs: [
      { q: "What CMS is this site using?", a: "Enter the URL in the tool above. We inspect HTML, headers, and asset paths and report the most likely CMS along with secondary signals — usually in under 2 seconds." },
      { q: "What CMS is this website using if it's on WordPress?", a: "If the site runs WordPress you'll see /wp-content/ in asset URLs and a wp-json REST endpoint — both of which our CMS detector picks up automatically. We also identify the active theme when possible." },
      { q: "How do I check what CMS a website is using for free?", a: "Use the CMS checker above. It's free, requires no signup, and works on any public URL. Unlike BuiltWith or Wappalyzer there's no API limit or paywall." },
      { q: "Can the CMS detector identify headless sites?", a: "It can usually detect the frontend framework (Next.js, Gatsby, Astro, Nuxt). The headless backend (Sanity, Strapi, Contentful, Prismic) is rarely fingerprintable from the public HTML and is reported as 'headless / unknown CMS'." },
      { q: "What CMS does a site use if it's not WordPress?", a: "Common non-WordPress CMS platforms our detector recognises include Shopify, Wix, Squarespace, Webflow, Drupal, Joomla, Ghost, HubSpot CMS, Magento, BigCommerce, and Framer." },
      { q: "Why does CMS detection fail on some sites?", a: "Heavy theme customisation removes default markers. Aggressive caching or a reverse-proxy CDN strips response headers. In those cases we report 'Custom / unknown' rather than guess." },
      { q: "Is this CMS detector really free?", a: "Yes — 100% free, unlimited checks, no signup, no API key, no rate limit on normal usage." },
      { q: "What's the difference between a CMS, a website builder, and an e-commerce platform?", a: "A CMS (WordPress, Drupal) gives developers full control over content and code. A website builder (Wix, Squarespace) is fully hosted with a visual editor. An e-commerce platform (Shopify, BigCommerce) is a builder specialised for selling products. Our CMS detector identifies all three." },
    ],
    related: related("/tools/cms-detector"),
    outbound: [
      { label: "MDN — HTTP headers", href: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers", rel: "noopener noreferrer" },
      { label: "W3Techs CMS market share", href: "https://w3techs.com/technologies/overview/content_management", rel: "noopener noreferrer" },
      HOSTINGER,
    ],
    category: "tool",
    changefreq: "weekly",
    priority: "0.9",
    schemaType: "WebApplication",
    toolComponent: "CmsDetector",
  },
  {
    path: "/tools/website-down-checker",
    title: "Is It Down? Website Down Checker – Check Site Status",
    description: "Check if a website is down for everyone or just you. Free instant website status checker — HTTP status and response time.",

    h1: "Is This Website Down? — Free Down Checker",
    intro: "Check whether a website is down for everyone or just you. Our free website down checker pings the URL from our servers in real time and reports HTTP status code, response time, and reachability — no signup, instant answer, unlimited probes.",
    keywords: ["is it up", "is it down", "website down checker", "site down", "is this site down", "down for everyone or just me"],
    sections: [
      { heading: "Why your favourite site might be down", body: "Common causes: DNS misconfiguration, expired SSL certificate, server overload, scheduled maintenance, BGP routing problem, or an ISP issue local to you. Our checker rules out the local cause by probing from our servers." },
      { heading: "How the down checker works", body: "We send a real HTTP GET from our edge and measure response time and status code. 200–299 means up. 4xx/5xx means the server is reachable but returning errors. Timeout or network error means truly down." },
      { heading: "What to do when a site is genuinely down", body: "Check the host's status page. Run a DNS lookup to confirm records are correct. Verify SSL has not expired. If you own the site, contact your hosting provider — slow or unreliable hosts cost SEO ranking." },
    ],
    tables: [
      {
        caption: "Common HTTP status codes and what they mean",
        headers: ["Code", "Meaning", "Action"],
        rows: [
          ["200 OK", "Page loaded successfully", "Site is up"],
          ["301 / 302", "Redirect", "Follow the Location header"],
          ["403", "Forbidden", "Access denied — check auth / firewall"],
          ["404", "Not found", "URL does not exist on the server"],
          ["500", "Internal server error", "App crashed — check server logs"],
          ["502 / 504", "Bad / Gateway timeout", "Upstream is slow or unreachable"],
          ["503", "Service unavailable", "Server overloaded or in maintenance"],
        ],
      },
    ],
    faqs: [
      { q: "Is my favourite website down for everyone?", a: "Enter it above. We probe from our servers — if we get through, the issue is local to your network or ISP." },
      { q: "What does a 503 error mean?", a: "Service Unavailable. The server is up but temporarily overloaded or in maintenance. Try again in a few minutes." },
      { q: "Is the website down checker free?", a: "Yes — free, unlimited, no signup." },
      { q: "How often can I check the same site?", a: "As often as you want. We do not rate-limit individual lookups." },
    ],
    related: related("/tools/website-down-checker"),
    outbound: [MDN_HTTP, HOSTINGER],
    category: "tool",
    changefreq: "weekly",
    priority: "0.9",
    schemaType: "WebApplication",
    toolComponent: "IsItUp",
  },
  {
    path: "/tools/port-checker",
    title: "Port Checker – Test Open Ports on Any Server Free",
    description: "Check if a specific port is open on any server or IP. Free online port checker, instant results.",

    h1: "Port Checker — Test Open TCP Ports",
    intro: "Test whether a specific TCP port is open on any public host. Our free port checker is perfect for firewall debugging, verifying services like SSH, HTTPS, SMTP, and MySQL are reachable from the public internet, and diagnosing 'connection refused' errors.",
    keywords: ["port checker", "open port test", "tcp port check", "is port open", "online port scanner"],
    sections: [
      { heading: "What a port checker does", body: "A port checker attempts a TCP connection to a specific port on a remote host. If the connection succeeds, the port is open and a service is listening. If it times out, the port is filtered or closed." },
      { heading: "When to test a port", body: "After installing a new service (verify it is reachable), after a firewall change (confirm rules apply correctly), when a client reports 'connection refused', or when verifying that your hosting provider has not blocked an outbound port." },
      { heading: "Why a port might appear closed", body: "Firewall rules (cloud security group, iptables, ufw), the service is not running, the service binds to localhost only (127.0.0.1 instead of 0.0.0.0), or your hosting provider blocks the port by default (port 25 is famously blocked on most networks)." },
    ],
    tables: [
      {
        caption: "Common ports and their services",
        headers: ["Port", "Service", "Notes"],
        rows: [
          ["22", "SSH", "Remote shell"],
          ["25 / 465 / 587", "SMTP / SMTPS / Submission", "Email — 25 often blocked"],
          ["80", "HTTP", "Unencrypted web"],
          ["443", "HTTPS", "TLS web"],
          ["3306", "MySQL", "Should not be public"],
          ["5432", "PostgreSQL", "Should not be public"],
          ["6379", "Redis", "Should not be public"],
          ["27017", "MongoDB", "Should not be public"],
          ["8080 / 8443", "Alt HTTP / HTTPS", "App servers, admin UIs"],
        ],
      },
    ],
    faqs: [
      { q: "How do I check if a port is open?", a: "Enter the host and port above, click check. If we connect successfully, the port is open." },
      { q: "Is the port checker free?", a: "Yes — free, unlimited tests, no signup." },
      { q: "Why is port 25 always blocked?", a: "Most hosting providers and home ISPs block outbound port 25 to prevent spam. Use 587 (submission) or 465 (SMTPS) for email." },
      { q: "Can I scan multiple ports at once?", a: "Currently single-port for ethics — please do not use this tool for unauthorised port scanning, which is illegal in most jurisdictions." },
    ],
    related: related("/tools/port-checker"),
    outbound: [{ label: "IANA — Service Name and Port Registry", href: "https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml", rel: "noopener noreferrer" }, HOSTINGER],
    category: "tool",
    changefreq: "weekly",
    priority: "0.8",
    schemaType: "WebApplication",
    toolComponent: "PortChecker",
  },
  {
    path: "/tools/domain-compare",
    title: "Domain Compare – Compare Hosting, DNS & SSL of 2 Sites",
    description: "Compare two domains side by side — hosting provider, DNS records, SSL status, and more.",

    h1: "Domain Compare — Side-by-Side Hosting Comparison",
    intro: "Compare two domains side by side — hosting provider, server location, DNS records, WHOIS, SSL grade, and performance. Perfect for competitive research, agency client audits, and migration planning. Free with no signup and unlimited comparisons.",
    keywords: ["compare domains", "domain compare", "side by side hosting compare", "competitor hosting research", "compare web hosts"],
    sections: [
      { heading: "What domain compare reveals", body: "Both domains' hosting provider, IP geolocation, nameservers, mail servers, TLS grade, performance scores, and WHOIS. Differences are highlighted so you can spot infrastructure gaps instantly." },
      { heading: "Use cases for domain compare", body: "Competitive analysis (what stack does the competition trust?), agency reporting (your client vs their rival), pre-migration benchmarking, and qualifying sales prospects by infrastructure maturity." },
      { heading: "What 'better' hosting looks like", body: "Lower TTFB, modern TLS 1.3, HTTP/2 or HTTP/3, geographic proximity to audience, strong security headers (HSTS, CSP), and a reputable provider like Hostinger, AWS, or Cloudflare." },
    ],
    tables: [
      {
        caption: "What we compare side by side",
        headers: ["Category", "Fields"],
        rows: [
          ["Hosting", "Provider, ASN, server IP, location"],
          ["DNS", "Nameservers, MX, TXT, A/AAAA"],
          ["WHOIS", "Registrar, age, expiry"],
          ["Security", "TLS version, HSTS, CSP, X-Frame-Options"],
          ["Performance", "TTFB, status code, response time"],
        ],
      },
    ],
    faqs: [
      { q: "How does domain compare work?", a: "Enter two domains. We run our full hosting lookup on each in parallel and present the data side by side, highlighting differences." },
      { q: "Is domain compare free?", a: "Yes — free, no signup, unlimited comparisons." },
      { q: "Can I compare more than two domains?", a: "Currently two at a time. Run multiple sessions for larger batches." },
      { q: "Does the compare tool include security and SSL?", a: "Yes — TLS version and key security headers appear in the comparison." },
    ],
    related: related("/tools/domain-compare"),
    outbound: [HOSTINGER, ICANN, SSL_LABS],
    category: "tool",
    changefreq: "weekly",
    priority: "0.9",
    schemaType: "WebApplication",
    toolComponent: "DomainCompare",
  },
];

// ---------- Overlay rich AEO/GEO content from toolContent.json -----------
// Each tool gets: quickAnswer, geoNote, keyPoints, expanded sections w/ bullets,
// useCases, troubleshooting, and 10+ FAQs (1500-2300 body words per page).
import toolContentRaw from "./toolContent.json";
type ToolContent = {
  quickAnswer: string;
  geoNote: string;
  keyPoints: string[];
  sections: RichSection[];
  useCases: UseCase[];
  troubleshooting: Troubleshoot[];
  faqs: FAQ[];
};
const toolContent = toolContentRaw as Record<string, ToolContent>;
const slugFromPath = (p: string) => p.replace(/^\/tools\//, "");

// NOTE: `sections` from toolContent.json is deliberately NOT used. Those were
// long essay-style blocks that duplicated each other and blew past the prose
// budget of the pages actually ranking in this niche (300-500 words). Tool page
// prose now comes from DEPTH_CONTENT ("How it works" + "How to read results").
for (const route of TOOL_ROUTES) {
  const rich = toolContent[slugFromPath(route.path)];
  if (!rich) continue;
  route.quickAnswer = rich.quickAnswer;
  route.geoNote = rich.geoNote;
  route.keyPoints = rich.keyPoints;
  route.useCases = rich.useCases;
  route.troubleshooting = rich.troubleshooting;
  // Merge FAQs: keep originals first, append AI-generated, dedupe by question.
  const seen = new Set(route.faqs.map((f) => f.q.toLowerCase()));
  for (const f of rich.faqs) {
    if (!seen.has(f.q.toLowerCase())) {
      route.faqs.push(f);
      seen.add(f.q.toLowerCase());
    }
  }
}




// ---------- GUIDES & PROVIDER PAGES ----------
// Long-form content lives in src/lib/content (Markdown bodies, author, dates).
export { GUIDE_ROUTES };

// ---------- POLICY PAGES (AdSense-required, in footer only) ----------

export const POLICY_ROUTES: RouteContent[] = [
  {
    path: "/privacy",
    title: "Privacy Policy — Site Host Finder",
    description: "How Site Host Finder collects, uses, and protects your data when you use our free host checker and webmaster tools.",
    h1: "Privacy Policy",
    intro: "Site Host Finder respects your privacy. This page explains what data we collect, how we use it, who we share it with, your rights, and how to contact us about privacy.",
    keywords: ["privacy policy"],
    sections: [
      { heading: "Information we collect", body: "We do not require accounts. Domain lookups are processed in real time and not stored against your identity. Server logs may temporarily contain IP addresses for abuse prevention (deleted within 30 days). If we enable analytics (Google Analytics 4), it sets cookies only according to your cookie choice." },
      { heading: "Advertising", body: "We display ads via Google AdSense. Google and its partners may use cookies to serve and measure ads. You can manage or opt out of personalised advertising via Google Ads Settings (adssettings.google.com) and aboutads.info. We do not use any other advertising network." },
      { heading: "Cookies and your choices", body: "Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and other websites. Google's use of advertising cookies enables it and its partners to serve ads based on your visits to this site and/or other sites on the internet. Visitors in the EEA, the UK and Switzerland are asked for consent through Google's certified consent message (IAB TCF); everyone else sees our cookie banner, where you can accept, reject non-essential cookies or choose per category. If you decline personalised advertising, Google shows non-personalised ads only. You can change your choice at any time with the 'Cookie settings' link in the footer, opt out of personalised advertising at adssettings.google.com, or learn how Google uses data at policies.google.com/technologies/partner-sites. The tools work whether or not you accept cookies." },
      { heading: "Third-party services", body: "Google AdSense, Google Analytics, our backend infrastructure provider, and the public data sources our tools query (DNS resolvers, WHOIS registries, IP registries and the target website itself). Each has its own privacy policy. We never sell your data." },
      { heading: "Your rights", body: "EU/UK/California residents may request access, deletion, or portability of any personal data we hold. Email contact@sitehostfinder.online." },
      { heading: "Changes", body: "We may update this policy. Material changes will be announced on this page with a revised date." },
    ],
    faqs: [],
    related: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Disclaimer", href: "/disclaimer" },
      { label: "Contact", href: "/contact" },
    ],
    outbound: [
      { label: "Google Ads Settings", href: "https://adssettings.google.com", rel: "noopener noreferrer" },
      { label: "AboutAds opt-out", href: "https://www.aboutads.info", rel: "noopener noreferrer" },
      { label: "How Google uses data from partner sites", href: "https://policies.google.com/technologies/partner-sites", rel: "noopener noreferrer" },
    ],
    dateModified: "2026-12-06",
    category: "policy",
    changefreq: "yearly",
    priority: "0.3",
    schemaType: "WebPage",
  },
  {
    path: "/terms",
    title: "Terms of Service — Site Host Finder",
    description: "Terms governing your use of Site Host Finder's free host checker, DNS lookup, WHOIS, and related tools.",
    h1: "Terms of Service",
    intro: "By using Site Host Finder you agree to these Terms of Service. Please read them carefully before using our tools.",
    keywords: ["terms of service"],
    sections: [
      { heading: "Use of service", body: "Site Host Finder provides hosting lookup, DNS, WHOIS, and related tools 'as is' without warranties. Do not use the service for unlawful purposes, abuse our infrastructure, scrape at high volume, or attempt to disrupt the service." },
      { heading: "Accuracy of data", body: "DNS, WHOIS, and IP data may change at any time. We provide best-effort accuracy but make no guarantees. Do not rely solely on our output for critical decisions." },
      { heading: "Intellectual property", body: "All content, design, branding, and code are property of Site Host Finder. You may not reproduce, mirror, or redistribute without written permission." },
      { heading: "Affiliate disclosure", body: "We earn commissions from Hostinger referrals via the cloaked link at /go/hostinger. Recommendations are based on genuine evaluation; commissions do not increase your price." },
      { heading: "Limitation of liability", body: "Site Host Finder is not liable for any indirect, incidental, special, or consequential damages arising from use of the service." },
      { heading: "Changes to terms", body: "We may update these terms. Continued use constitutes acceptance of changes." },
    ],
    faqs: [],
    related: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Disclaimer", href: "/disclaimer" },
      { label: "Contact", href: "/contact" },
    ],
    outbound: [],
    category: "policy",
    changefreq: "yearly",
    priority: "0.3",
    schemaType: "WebPage",
  },
  {
    path: "/disclaimer",
    title: "Disclaimer — Site Host Finder",
    description: "Legal disclaimer for Site Host Finder's free tools, third-party data sources, and affiliate links.",
    h1: "Disclaimer",
    intro: "The information on Site Host Finder is provided in good faith for educational and informational purposes only. We make no representations about accuracy, completeness, or reliability.",
    keywords: ["disclaimer"],
    sections: [
      { heading: "No professional advice", body: "Content is not legal, financial, or technical advice. Consult qualified professionals before acting on anything you read here." },
      { heading: "Third-party data", body: "DNS, WHOIS, and IP geolocation data comes from third-party sources (registrars, regional registries, geolocation providers). We are not responsible for inaccuracies in upstream data." },
      { heading: "Affiliate links", body: "Some outbound links — notably the cloaked /go/hostinger link to Hostinger — are affiliate links. We earn a commission if you purchase through them at no extra cost to you. We only recommend products we have personally evaluated." },
      { heading: "External links", body: "We are not responsible for the content or practices of external websites linked from our pages." },
    ],
    faqs: [],
    related: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Contact", href: "/contact" },
    ],
    outbound: [],
    category: "policy",
    changefreq: "yearly",
    priority: "0.3",
    schemaType: "WebPage",
  },
  {
    path: "/about",
    title: "About Site Host Finder and Mudit Agarwal",
    description: "Site Host Finder is built and maintained by Mudit Agarwal. How the tools work, where the data comes from, how guides are written and how the site is funded.",
    h1: "About Site Host Finder",
    intro: "Site Host Finder is a free set of website lookup tools (host checker, DNS, WHOIS, IP, SSL, HTTP headers and CMS detection) plus guides that explain what the results mean. It is built and maintained by Mudit Agarwal.",
    keywords: ["about site host finder", "mudit agarwal"],
    sections: [
      { heading: "Who runs this site", body: "I'm Mudit Agarwal, the founder and developer of Site Host Finder. I designed and built the tools on this site, I maintain the detection rules behind the host checker, and I write the guides and the hosting provider reference. You can see my code and other projects on GitHub at github.com/mudit-lgtm. The site is independent: it isn't owned by, or part of, any hosting company." },
      { heading: "Why I built it", body: "Finding out who hosts a website should be simple, but the answer is often wrong or misleading: a lookup says Cloudflare when the site is really on Hostinger, or names the domain registrar instead of the host. Site Host Finder combines IP ownership, DNS, HTTP headers and platform fingerprints into one report, and says so when it can't be sure, for example when a site is behind a CDN." },
      { heading: "Where the data comes from", body: "Every result comes from public internet data, fetched live when you run a lookup: DNS records from public resolvers, IP and network (ASN) registration data, WHOIS/RDAP registry records, TLS certificates and the HTTP response the target site sends. Provider names are matched using the fingerprints documented on our hosting provider pages. Lookups are not sold or shared." },
      { heading: "How the guides are written", body: "Each guide is written and reviewed by me, checked against the providers' own documentation and the output of our tools, and dated with when it was last updated. When a provider changes its setup or a reader reports an error, I correct the page and update the date. Corrections are welcome at contact@sitehostfinder.online." },
      { heading: "How the site is funded", body: "The tools are free. The site is funded by advertising (Google AdSense) and by an affiliate link to Hostinger: if you buy hosting through it, the site may earn a commission at no extra cost to you. Affiliate links are labelled, and they don't change what the tools report or what the guides recommend." },
      { heading: "Contact", body: "Email contact@sitehostfinder.online for bug reports, corrections, feature ideas or partnership questions. I read every message." },
    ],
    faqs: [],
    related: [
      { label: "Host Checker", href: "/" },
      { label: "Blog", href: "/guides" },
      { label: "Hosting provider fingerprints", href: "/hosts" },
      { label: "Contact", href: "/contact" },
    ],
    outbound: [{ label: "Mudit Agarwal on GitHub", href: "https://github.com/mudit-lgtm", rel: "me noopener noreferrer" }],
    dateModified: "2026-12-05",
    category: "policy",
    changefreq: "yearly",
    priority: "0.4",
    schemaType: "WebPage",
  },
  {
    path: "/contact",
    title: "Contact Site Host Finder",
    description: "Get in touch with Site Host Finder for feedback, bug reports, or partnership inquiries — we reply within 24–48 hours.",
    h1: "Contact Us",
    intro: "Questions, feedback, bug reports, or partnership ideas? We'd love to hear from you. We typically respond within 24–48 hours.",
    keywords: ["contact site host finder"],
    sections: [
      { heading: "Email", body: "Reach us at contact@sitehostfinder.online. For bug reports, please include the URL you were checking, your browser, and a screenshot if possible." },
      { heading: "Feedback", body: "Want a new tool? Found an inaccurate hosting match? Tell us. User feedback drives our roadmap." },
      { heading: "Partnerships & press", body: "For affiliate partnerships, API access, press inquiries, or sponsorships, use the same email." },
    ],
    faqs: [],
    related: [
      { label: "About Us", href: "/about" },
      { label: "DNS Lookup", href: "/tools/dns-lookup" },
      { label: "Hosting Guide", href: "/guides/what-is-web-hosting" },

      { label: "Host Checker", href: "/" },
    ],
    outbound: [],
    category: "policy",
    changefreq: "yearly",
    priority: "0.3",
    schemaType: "WebPage",
  },
];

// Merge AEO enrichment blocks (key takeaways / common errors / summary) into routes.
// Homepage is intentionally excluded — it is a pure tool page with no essay blocks.
for (const route of [HOME_ROUTE, ...TOOL_ROUTES]) {
  if (route.path === "/") continue;
  const extras = ROUTE_EXTRAS[route.path];
  if (!extras) continue;
  route.keyTakeaways = extras.keyTakeaways;
  route.commonErrors = extras.commonErrors;
  route.summary = extras.summary;
}

/** Trim prose to whole sentences within a word budget. */
function trimToWords(body: string, max: number): string {
  // Split only on sentence ends followed by a space + capital letter, so
  // "wix.com" or "window.SQUARESPACE_CONTEXT" never break a sentence apart.
  const sentences = body.split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/);
  const out: string[] = [];
  let n = 0;
  for (const s of sentences) {
    const w = s.trim().split(/\s+/).length;
    if (out.length && n + w > max) break;
    out.push(s.trim());
    n += w;
  }
  return out.join(" ");
}

// Homepage: append depth sections. Tool pages: prose is REPLACED by exactly two
// short blocks — "How it works" and "How to read your results" — keeping total
// tool-page prose in the 300-500 word range that ranking competitors use.
for (const route of [HOME_ROUTE, ...TOOL_ROUTES]) {
  if (route.path === "/") continue; // homepage stays a lean tool page
  const depth = DEPTH_CONTENT[route.path];
  if (!depth) continue;

  if (route.category === "tool") {
    const howWorks = depth.sections.find((s) => /works|compares/i.test(s.heading));
    const howRead = depth.sections.find((s) => /^how to read/i.test(s.heading));
    route.sections = [howWorks, howRead]
      .filter((s): s is RichSection => Boolean(s))
      .map((s) => ({ ...s, body: trimToWords(s.body, 80), bullets: s.bullets }));
  } else {
    const seenHeadings = new Set(route.sections.map((s) => s.heading.toLowerCase()));
    for (const s of depth.sections) {
      if (!seenHeadings.has(s.heading.toLowerCase())) {
        route.sections.push(s);
        seenHeadings.add(s.heading.toLowerCase());
      }
    }
  }

  const seenQ = new Set(route.faqs.map((f) => f.q.toLowerCase()));
  for (const f of depth.faqs || []) {
    if (!seenQ.has(f.q.toLowerCase())) {
      route.faqs.push(f);
      seenQ.add(f.q.toLowerCase());
    }
  }
}

// ---------- FINAL NORMALIZATION PASS ----------
// Three content layers (base literals -> toolContent.json -> DEPTH_CONTENT) were
// merged additively, which produced near-duplicate sections and 16-25 FAQs per
// tool page. This pass removes semantic duplicates and caps length so each page
// reads like a tool + tight reference guide, not a blog essay.

const STOP = new Set(["the","a","an","of","for","to","and","in","is","how","what","why","your","you","this","it","on","with","does","do","are","can","my","use","using","when"]);
const tokens = (s: string) =>
  new Set(
    s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)),
  );

/** Jaccard overlap between two strings' significant tokens. */
function similarity(a: string, b: string): number {
  const ta = tokens(a);
  const tb = tokens(b);
  if (!ta.size || !tb.size) return 0;
  let shared = 0;
  ta.forEach((t) => { if (tb.has(t)) shared++; });
  return shared / Math.min(ta.size, tb.size);
}

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

const MAX_SECTIONS = 7;
const MAX_PROSE_WORDS = 1100;
/** Tool pages cap at 4 FAQs; the homepage shows 8. */
const FAQ_CAP: Record<string, number> = {
  "/": 8,
};
const DEFAULT_FAQ_CAP = 4;

for (const route of [HOME_ROUTE, ...TOOL_ROUTES]) {
  // 1. Sections — drop near-duplicate headings or bodies, keep first (best) version.
  const keptSections: RichSection[] = [];
  for (const s of route.sections) {
    const dup = keptSections.some(
      (k) => similarity(k.heading, s.heading) >= 0.6 || similarity(k.body, s.body) >= 0.55,
    );
    if (!dup) keptSections.push(s);
  }

  // 2. Cap section count and total prose length.
  const capped: RichSection[] = [];
  let prose = wordCount(route.intro);
  for (const s of keptSections) {
    if (capped.length >= MAX_SECTIONS) break;
    const w = wordCount(s.body) + (s.bullets || []).reduce((n, b) => n + wordCount(b), 0);
    if (capped.length >= 3 && prose + w > MAX_PROSE_WORDS) continue;
    capped.push(s);
    prose += w;
  }
  route.sections = capped;

  // 3. FAQs — drop semantic duplicates, then rank by keyword relevance and cap.
  const kw = route.keywords.map((k) => k.toLowerCase());
  const uniqueFaqs: FAQ[] = [];
  for (const f of route.faqs) {
    if (!uniqueFaqs.some((k) => similarity(k.q, f.q) >= 0.7)) uniqueFaqs.push(f);
  }
  const score = (f: FAQ) => {
    const q = f.q.toLowerCase();
    return kw.reduce((n, k) => n + (q.includes(k) ? 2 : 0), 0) + (q.length < 70 ? 1 : 0);
  };
  const cap = FAQ_CAP[route.path] ?? DEFAULT_FAQ_CAP;
  route.faqs = uniqueFaqs
    .map((f, i) => ({ f, i, s: score(f) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, cap)
    .map((x) => x.f);

  // 4. Trim overlapping long-form blocks that repeat the sections.
  if (route.useCases && route.useCases.length > 4) route.useCases = route.useCases.slice(0, 4);
  if (route.troubleshooting && route.troubleshooting.length > 4) route.troubleshooting = route.troubleshooting.slice(0, 4);
}





export const ALL_ROUTES: RouteContent[] = [

  HOME_ROUTE,
  TOOLS_HUB_ROUTE,
  ...TOOL_ROUTES,
  GUIDES_HUB_ROUTE,
  ...GUIDE_ROUTES,
  HOSTS_HUB_ROUTE,
  ...PROVIDER_ROUTES,
  ...POLICY_ROUTES,
];

/** Article-style routes rendered by GuidePage (guides, provider pages, hubs). */
export const ARTICLE_ROUTES: RouteContent[] = [TOOLS_HUB_ROUTE, GUIDES_HUB_ROUTE, ...GUIDE_ROUTES, HOSTS_HUB_ROUTE, ...PROVIDER_ROUTES];

// ---------- TOOL PAGE CLEANUP ----------
// Drop the generic, templated blocks (geo claims, "quick answer", "what this
// page covers", use cases, troubleshooting, closing summary) so each tool page
// is the tool + how it works + how to read results + real mistakes + FAQs,
// and link each tool to the guide that explains its results in depth.
const TOOL_GUIDES: Record<string, { label: string; href: string }[]> = {
  "/tools/dns-lookup": [{ label: "Guide: DNS records explained", href: "/guides/dns-records-explained" }],
  "/tools/whois-lookup": [{ label: "Guide: registrar vs web host vs DNS provider", href: "/guides/domain-registrar-vs-web-host-vs-dns-provider" }],
  "/tools/ip-checker": [{ label: "Guide: what is an ASN?", href: "/guides/what-is-an-asn-and-ip-owner" }],
  "/tools/reverse-ip-lookup": [{ label: "Guide: find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" }],
  "/tools/ssl-checker": [{ label: "Guide: move a website without downtime", href: "/guides/how-to-move-a-website-to-a-new-host" }],
  "/tools/http-headers": [{ label: "Guide: find the real host behind Cloudflare", href: "/guides/website-behind-cloudflare-find-real-host" }],
  "/tools/cms-detector": [{ label: "Guide: what CMS is this site using?", href: "/guides/how-to-tell-what-cms-a-website-uses" }],
  "/tools/website-down-checker": [{ label: "Guide: where is my website hosted?", href: "/guides/find-who-hosts-your-own-website" }],
  "/tools/port-checker": [{ label: "Guide: what is web hosting?", href: "/guides/what-is-web-hosting" }],
  "/tools/domain-compare": [{ label: "Guide: shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" }],
};
for (const route of TOOL_ROUTES) {
  route.geoNote = undefined;
  route.quickAnswer = undefined;
  route.keyPoints = undefined;
  route.useCases = undefined;
  route.troubleshooting = undefined;
  route.summary = undefined;
  const extra = [...(TOOL_GUIDES[route.path] ?? []), { label: "Hosting provider fingerprints", href: "/hosts" }];
  route.related = [...extra, ...route.related.filter((r) => !extra.some((e) => e.href === r.href) && !r.href.startsWith("/guides/"))];
}

// ---------- ACCURACY OVERRIDES ----------
// Tool copy must describe what each tool actually does. These replace earlier
// generated text that overclaimed (live TLS handshakes, cipher/key reporting,
// mixed-content scanning, IPv6 detection, "unlimited" third-party lookups).
const ACCURACY: Record<string, {
  intro?: string;
  takeaways?: Record<number, string>;
  sections?: Record<string, string>;
  faqs?: Record<string, { q?: string; a: string } | null>;
}> = {
  "/tools/ssl-checker": {
    intro: "Check whether a website's HTTPS works and when its certificate expires. The SSL checker confirms a browser-trusted certificate live, then shows the issuer, validity dates, days left and covered hostnames from public Certificate Transparency logs.",
    takeaways: {
      0: "The SSL checker confirms HTTPS works with a browser-trusted certificate, then shows the issuer, validity dates, days to expiry and hostnames covered.",
    },
    sections: {
      "How the SSL checker works": "First we request the site over HTTPS from our server. That request only succeeds if the certificate is valid, unexpired, matches the hostname and chains to a trusted root, so a pass means visitors won't see a warning. Then we read the latest certificate issued for the domain from public Certificate Transparency logs, which every trusted certificate authority must publish to, and show its issuer, dates and hostnames.",
    },
    faqs: {
      "What does 'mixed content' mean and how does the SSL Checker help?": {
        q: "Does the SSL checker detect mixed content?",
        a: "No. Mixed content (an HTTPS page loading images or scripts over plain HTTP) is a page-level problem, not a certificate problem. Check your browser's developer console on the page: it lists every insecure resource.",
      },
    },
  },
  "/tools/reverse-ip-lookup": {
    faqs: {
      "Is reverse IP lookup free here?": { a: "Yes, it's free with no signup. The domain list comes from a third-party passive DNS source with a daily quota, so on very busy days the list can be temporarily unavailable; the PTR record still works." },
      "How does shared hosting lookup work?": { a: "We resolve the domain to its IP, read the IP's PTR (reverse DNS) record live, and query a passive DNS dataset for other domains that have been seen pointing to the same address. It's a strong sample of the sites on that server, not a complete inventory." },
    },
  },
  "/tools/ip-checker": {
    takeaways: {
      0: "See your own public IPv4 address instantly, then look up its network owner, ASN and approximate location in one click.",
    },
    sections: {
      "How the IP checker works": "There are two directions to this tool. Your own address is detected by asking a public IP echo service which address your browser's request came from, which is exactly what every website you visit sees. For any other IP or domain, we look up the network that announces the address (its ASN and organisation), match it against known hosting providers, estimate its location and read its reverse DNS (PTR) record.",
    },
    faqs: {
      "How does an IP host checker work?": { a: "It looks up which network announces the IP address (its ASN and organisation in the regional registries), matches that against known hosting providers, CDNs and clouds, and adds approximate location and reverse DNS." },
    },
  },
};

for (const route of TOOL_ROUTES) {
  const fix = ACCURACY[route.path];
  if (!fix) continue;
  if (fix.intro) route.intro = fix.intro;
  if (fix.takeaways && route.keyTakeaways) {
    for (const [i, t] of Object.entries(fix.takeaways)) route.keyTakeaways[Number(i)] = t;
  }
  if (fix.sections) {
    route.sections = route.sections.map((sec) => (fix.sections![sec.heading] ? { ...sec, body: fix.sections![sec.heading] } : sec));
  }
  if (fix.faqs) {
    route.faqs = route.faqs.flatMap((f) => {
      if (!(f.q in fix.faqs!)) return [f];
      const r = fix.faqs![f.q];
      return r ? [{ q: r.q ?? f.q, a: r.a }] : [];
    });
  }
}

// 301 redirects — old/duplicate URLs collapsed into the home host checker.
export const REDIRECTS_301: { from: string; to: string }[] = [
  { from: "/tools/hosting-checker", to: "/" },
  { from: "/tools/hosting-lookup", to: "/" },
  { from: "/tools/find-website-host", to: "/" },
  { from: "/tools/where-is-website-hosted", to: "/" },
  { from: "/tools/who-is-hosting", to: "/" },
];
