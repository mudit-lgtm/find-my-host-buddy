// Long-form guides (/guides/*) and the /guides hub.
// Written by Mudit Agarwal. Each guide targets a real search query the site
// already gets impressions for (Search Console, Sept-Dec 2026).
import type { RouteContent } from "@/lib/seo/keywordMap";
import { CONTENT_DATE } from "./providers";

type GuideInput = Omit<RouteContent, "category" | "changefreq" | "priority" | "sections" | "keywords" | "outbound"> & {
  keywords?: string[];
  outbound?: RouteContent["outbound"];
};

const ext = (label: string, href: string) => ({ label, href, rel: "noopener noreferrer" });

/** First figure in a Markdown body: ![alt](src "caption"){WxH} */
function leadImage(body?: string): RouteContent["image"] {
  const m = body?.match(/!\[([^\]]+)\]\((\S+?)(?:\s+"[^"]*")?\)\{(\d+)x(\d+)\}/);
  return m ? { alt: m[1], src: m[2], width: Number(m[3]), height: Number(m[4]) } : undefined;
}

function guide(g: GuideInput): RouteContent {
  return {
    image: leadImage(g.body),
    keywords: [],
    outbound: [],
    ...g,
    sections: [],
    category: "guide",
    section: "guides",
    changefreq: "monthly",
    priority: "0.7",
    schemaType: "Article",
    datePublished: g.datePublished ?? CONTENT_DATE,
    dateModified: g.dateModified ?? CONTENT_DATE,
  };
}

export const GUIDE_ROUTES: RouteContent[] = [
  guide({
    path: "/guides/how-to-find-where-a-website-is-hosted",
    title: "How to Find Where a Website Is Hosted (5 Reliable Methods)",
    description: "Find who hosts any website using IP ownership, DNS, HTTP headers and WHOIS, and learn why CDNs like Cloudflare give misleading answers.",
    h1: "How to find where a website is hosted",
    intro: "To find where a website is hosted, look up the IP address its domain points to and check who owns that IP. That gives you the hosting company in most cases. When the answer is a CDN like Cloudflare, you need a few more clues. This guide covers the five methods I use, in the order I use them.",
    keywords: ["where is this website hosted", "find website host", "who is hosting this website"],
    body: `## The short answer

Enter the domain in our [host checker](/). It resolves the domain to an IP address, looks up the network that owns that address (its ASN), and maps that to a hosting company. For a site on a VPS, a cloud server or ordinary shared hosting, that's the answer.

The answer gets less reliable in two situations:

- The site is behind a **[CDN](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/) or reverse proxy** ([Cloudflare](/hosts/cloudflare), [Fastly](/hosts/fastly), [Akamai](/hosts/akamai)). The IP you see belongs to the CDN, not the host.
- The host **runs on someone else's cloud**. [SiteGround](/hosts/siteground) and [Kinsta](/hosts/kinsta) run on Google Cloud, and [WP Engine](/hosts/wp-engine) runs on Google Cloud and AWS, so the IP owner is the cloud, not the brand.

The methods below handle both cases.

![Flowchart of a hosting lookup: a domain resolves through DNS to an IP address, the IP registry gives the network (ASN), and the network owner is matched to a hosting provider. If the owner is a CDN such as Cloudflare, the next step is to check MX records, subdomains and HTTP headers.](/images/guides/how-to-find-where-a-website-is-hosted.webp "A hosting lookup in four hops, plus the extra step for sites behind a CDN."){1500x700}

## Method 1: IP address and network owner

Every website answers from an IP address. [Regional internet registries](https://www.iana.org/numbers) record which organisation each block of addresses belongs to, and every network that routes traffic has an autonomous system number (ASN). Looking up the ASN tells you whose network the server is on: \`AS24940\` is [Hetzner](/hosts/hetzner), \`AS14061\` is [DigitalOcean](/hosts/digitalocean), \`AS16509\` is [Amazon](/hosts/amazon-web-services). The [ASN guide](/guides/what-is-an-asn-and-ip-owner) explains how that mapping works.

You can do it yourself from a terminal:

\`\`\`
nslookup example.com
whois 203.0.113.10
\`\`\`

The first command ([nslookup](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup) works on Windows, macOS and Linux) gives you the IP. The second shows the organisation and network that hold it; ICANN's [registration data lookup](https://lookup.icann.org/) does the same in a browser. Our [IP checker](/tools/ip-checker) does both in one step and adds the server's approximate location.

## Method 2: DNS records

A [DNS lookup](/tools/dns-lookup) shows three things that matter here (each record type is explained in [DNS records explained](/guides/dns-records-explained)):

1. **A / AAAA records**: the IP addresses the domain points to (feed these into method 1).
2. **CNAME records**: aliases such as \`shops.myshopify.com\`, \`*.wpengine.com\` or \`cname.vercel-dns.com\`. A CNAME to a platform's domain is often the single clearest proof of where a site lives.
3. **NS records**: the nameservers. These show who manages the DNS, which is often the registrar's default, so treat them as a hint, not proof. \`ns1.dns-parking.com\` suggests Hostinger; \`domaincontrol.com\` only tells you the DNS is at GoDaddy.

MX and TXT records help too. Mail is rarely routed through a CDN, so the mail host or an SPF \`include:\` often names the real hosting company.

## Method 3: HTTP response headers

When a browser requests a page, the server sends back [HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers) along with the HTML. Many hosts and platforms leave a signature in them. Check any site with the [HTTP header checker](/tools/http-headers):

| Header | Means |
|---|---|
| \`server: cloudflare\`, \`cf-ray\` | Behind Cloudflare's proxy |
| \`x-kinsta-cache\` | Hosted on Kinsta |
| \`platform: hostinger\` | Hosted on Hostinger |
| \`x-powered-by: WP Engine\` | Hosted on WP Engine |
| \`server: Vercel\`, \`x-vercel-id\` | Deployed on Vercel |
| \`server: Netlify\` | Deployed on Netlify |
| \`server: Pepyaka\` | Built on Wix |
| \`powered-by: Shopify\` | A Shopify store |

Headers are useful because many of them pass straight through a CDN. A site behind Cloudflare can still show \`platform: hostinger\` or \`x-kinsta-cache\` in the same response. The full list of signals for each provider is in our [hosting fingerprints reference](/hosts).

## Method 4: Reverse IP lookup

A [reverse IP lookup](/tools/reverse-ip-lookup) shows which other domains share the same IP address. Hundreds of unrelated small sites on one IP is the classic sign of shared hosting. A single domain usually means a VPS, a dedicated server or a platform that gives each customer its own address. The reverse DNS name of the IP can also give the host away: \`clients.your-server.de\` is Hetzner, and \`unifiedlayer.com\` is Bluehost or HostGator.

## Method 5: WHOIS (and why it's often the wrong tool)

A [WHOIS lookup](/tools/whois-lookup) tells you where the **domain** is registered, not where the **website** is hosted. Plenty of sites register their domain at Namecheap or GoDaddy and host on AWS. WHOIS is still useful for the domain's age, its registrar and its nameservers, and the registrar is who you contact if you've lost access to the domain itself. For more on that distinction, read [registrar vs host vs DNS provider](/guides/domain-registrar-vs-web-host-vs-dns-provider).

## When the answer is Cloudflare

Cloudflare's proxy sits in front of millions of sites, so "Cloudflare" is the most common answer a host checker gives. It's also the least useful one. I wrote a separate guide on [finding the real host behind Cloudflare](/guides/website-behind-cloudflare-find-real-host). In short: check MX and SPF records, look for unproxied subdomains such as \`mail.\` or \`ftp.\`, and read the response headers for a host signature.

## Putting it together: an example workflow

1. Run the domain through the host checker and note the IP owner.
2. If it's a CDN or a big cloud, open the DNS lookup and check CNAMEs, nameservers and MX.
3. Check the headers for a host or platform signature.
4. Run the [CMS detector](/tools/cms-detector). Knowing it's WordPress, Shopify or Wix narrows the options a lot.
5. If you still only see a CDN, the owner has hidden the origin on purpose. Contacting the site owner is the only reliable route left.
6. Checking two sites at once, such as your own against a competitor's? [Domain compare](/tools/domain-compare) runs these same signals on both domains side by side.`,
    faqs: [
      { q: "Can I find out where a website is hosted for free?", a: "Yes. IP ownership, DNS records and HTTP headers are all public. Our host checker, DNS lookup and header checker are free and need no signup." },
      { q: "Why do different hosting checkers give different answers?", a: "They use different signals. One reports the IP owner (which could be a CDN or cloud), another matches nameservers (which could just be the registrar), and some use their own databases. Comparing IP owner, DNS and headers gives the most reliable answer." },
      { q: "Is the domain registrar the same as the web host?", a: "Not necessarily. The registrar is where the domain name was bought, and the host is where the website's files and server live. They're often different companies." },
      { q: "Is it legal to look up who hosts a website?", a: "Yes. These lookups only read public internet records: DNS, IP registration data and the headers a server sends to every visitor." },
    ],
    related: [
      { label: "Hosting provider fingerprints", href: "/hosts" },
      { label: "Find the real host behind Cloudflare", href: "/guides/website-behind-cloudflare-find-real-host" },
      { label: "What is an ASN?", href: "/guides/what-is-an-asn-and-ip-owner" },
      { label: "Host checker", href: "/" },
    ],
    outbound: [ext("ARIN — WHOIS / RDAP search", "https://search.arin.net/rdap/"), ext("Cloudflare — What is an origin server?", "https://www.cloudflare.com/learning/cdn/glossary/origin-server/")],
  }),

  guide({
    path: "/guides/website-behind-cloudflare-find-real-host",
    title: "Host Checker Says Cloudflare? How to Find the Real Host",
    description: "Why hosting lookups show Cloudflare for so many sites, what that result means, and legitimate ways to find the hosting company behind the proxy.",
    h1: "The host checker says \"Cloudflare\". Now what?",
    intro: "If a hosting lookup says a site is hosted by Cloudflare, you're almost certainly looking at Cloudflare's reverse proxy, not the server the website actually runs on. Here's what's going on, and the public clues that usually reveal the real hosting company.",
    keywords: ["website hosted by cloudflare", "find real ip behind cloudflare", "hosting checker shows cloudflare"],
    body: `## Why Cloudflare shows up so often

Cloudflare offers a free plan that puts its network in front of a website. The site owner changes their nameservers to Cloudflare, switches the ["proxy" toggle](https://developers.cloudflare.com/dns/proxy-status/) on (the orange cloud), and from then on visitors' browsers connect to a Cloudflare edge server. Cloudflare fetches pages from the real server (the **origin**), caches what it can and passes the rest through.

A hosting checker asks DNS for the site's IP address, and DNS returns a Cloudflare address in \`AS13335\`, one of the ranges Cloudflare [publishes](https://www.cloudflare.com/ips/). The checker correctly reports that this IP belongs to Cloudflare. It just isn't the answer you wanted.

![Diagram: a visitor's request goes to a Cloudflare edge server with an AS13335 IP address, which forwards it to the hidden origin server. Three public clues point to the origin: MX and SPF records, unproxied subdomains, and host-specific HTTP headers.](/images/guides/website-behind-cloudflare-find-real-host.webp "Lookups see Cloudflare's edge. Mail records, subdomains and headers often point to the origin."){1500x700}

## When Cloudflare really is the host

Sometimes Cloudflare is the real answer:

- **[Cloudflare Pages](https://developers.cloudflare.com/pages/)** sites (often with a \`*.pages.dev\` alias) are static sites hosted by Cloudflare.
- **Cloudflare Workers** apps run on Cloudflare's edge, with no separate origin.

If the site is a static site or a small app and none of the clues below point anywhere else, it may be one of these.

## Clue 1: response headers from the origin

Cloudflare passes most of the origin's response headers through. Run the site through the [HTTP header checker](/tools/http-headers) and look past \`server: cloudflare\` and \`cf-ray\`:

- \`x-kinsta-cache\`: [Kinsta](/hosts/kinsta) (Kinsta routes every site through Cloudflare).
- \`platform: hostinger\` or \`panel: hpanel\`: [Hostinger](/hosts/hostinger).
- \`x-powered-by: WP Engine\` or \`wpe-backend\`: [WP Engine](/hosts/wp-engine).
- \`powered-by: Shopify\` or \`x-shopid\`: [Shopify](/hosts/shopify), which also uses Cloudflare at its edge.
- \`x-litespeed-cache\`: a LiteSpeed web server, common on Hostinger, Namecheap and many cPanel hosts. It narrows things down without naming a host.

## Clue 2: mail and SPF records

Email isn't proxied through Cloudflare. A [DNS lookup](/tools/dns-lookup) of the domain's MX and TXT records often shows:

- MX records on the hosting company's own mail servers (common with cPanel shared hosting).
- An [SPF record](https://www.rfc-editor.org/rfc/rfc7208) such as \`v=spf1 include:_spf.<host>.com ~all\` that names the host's outgoing mail servers.

If MX points to Google Workspace or Microsoft 365, mail tells you nothing about the web host, so move on to the next clue. ([DNS records explained](/guides/dns-records-explained) shows how to read MX and TXT records.)

## Clue 3: unproxied subdomains

Owners often proxy \`www\` and the root domain but leave other subdomains grey-clouded, meaning not proxied. Common examples are \`mail.\`, \`ftp.\`, \`cpanel.\`, \`webmail.\`, \`direct.\` and \`staging.\`. If one of these resolves to a non-Cloudflare IP, check that IP with the [IP checker](/tools/ip-checker). It is frequently the same server as the website.

## Clue 4: the platform itself

Run the [CMS detector](/tools/cms-detector). If the site is Shopify, Wix or Squarespace, the platform is the host, and Cloudflare (or another CDN) is just part of how the platform delivers pages. Each platform's fingerprints are listed in our [provider reference](/hosts).

## What not to do

Some tutorials suggest probing servers or using leaked data to unmask an origin IP. Don't. Beyond the ethics, hammering random servers can breach the law or a provider's terms. If the public clues above don't reveal the host, the owner has protected the origin deliberately. The honest route is to ask them, or to contact Cloudflare's abuse form if you're reporting harmful content.

## If it's your own site

If your own site shows Cloudflare and you've forgotten where it's hosted, log into the Cloudflare dashboard, open **DNS**, and look at the A or CNAME record for your domain. The value is your origin. Then check that IP with our [IP checker](/tools/ip-checker). The [lost-access guide](/guides/find-who-hosts-your-own-website) covers the rest.`,
    faqs: [
      { q: "Does Cloudflare host my website?", a: "Usually not. Unless you use Cloudflare Pages or Workers, your site's files live on your hosting provider's server, and Cloudflare proxies and caches requests in front of it." },
      { q: "Is it possible to hide a site's real host completely?", a: "Largely, yes. With all records proxied, mail hosted elsewhere and the origin firewall only accepting Cloudflare IPs, public lookups will only ever show Cloudflare." },
      { q: "How do I report abuse on a site behind Cloudflare?", a: "Use Cloudflare's abuse reporting form. Cloudflare forwards reports to the site's hosting provider and can share the host's identity with the reporter in some cases." },
    ],
    related: [
      { label: "Cloudflare fingerprints", href: "/hosts/cloudflare" },
      { label: "How to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
      { label: "HTTP header checker", href: "/tools/http-headers" },
      { label: "DNS lookup", href: "/tools/dns-lookup" },
    ],
    outbound: [ext("Cloudflare — Proxy status (orange vs grey cloud)", "https://developers.cloudflare.com/dns/proxy-status/"), ext("Cloudflare — Report abuse", "https://abuse.cloudflare.com/")],
  }),

  guide({
    path: "/guides/find-who-hosts-your-own-website",
    title: "Where Is My Website Hosted? Find Your Own Host and Log In",
    description: "Lost track of where your own website is hosted? Use DNS, IP lookups, email receipts and WHOIS to find your host and get back into your account.",
    h1: "Where is my website hosted? How to find your own host",
    intro: "It's common: a developer set up the site years ago, the invoices go to an old email address, and now nobody knows where the website lives. You can work it out from public records in a few minutes, then use the paper trail to get back into the account.",
    keywords: ["where is my website hosted", "who is hosting my website", "find my web host"],
    body: `## Step 1: find the server's network owner

Enter your domain in the [host checker](/). If it names a hosting company such as [Hostinger](/hosts/hostinger), [GoDaddy](/hosts/godaddy), [Bluehost](/hosts/bluehost), [SiteGround](/hosts/siteground) or [OVH](/hosts/ovhcloud), that's almost certainly where your account is.

If it names a **cloud** (AWS, Google Cloud, Azure, DigitalOcean), the site may be on a server your developer created, or on a managed host that runs on that cloud. If it names a **CDN** (Cloudflare, Fastly), you need step 2, and our guide to [the real host behind Cloudflare](/guides/website-behind-cloudflare-find-real-host) goes deeper.

![Decision flowchart for finding your own host: run the host checker; if the result is a CDN, open the CDN dashboard and check the A record; if it is a site builder like Wix or Shopify, log in to that platform; otherwise search your inbox for invoices and recover the hosting account.](/images/guides/find-who-hosts-your-own-website.webp "The decision path most people follow to find, and get back into, their own hosting."){1500x900}

## Step 2: check your DNS records

Open the [DNS lookup](/tools/dns-lookup) and look at:

- **Nameservers (NS)**: they tell you where to log in to change DNS. \`*.ns.cloudflare.com\` means a Cloudflare account; \`domaincontrol.com\` means GoDaddy; \`registrar-servers.com\` means Namecheap; \`dns-parking.com\` means Hostinger.
- **A record or CNAME**: where the website itself points. A CNAME such as \`*.wpenginepowered.com\`, \`shops.myshopify.com\` or \`ext-cust.squarespace.com\` names the platform outright.
- **MX records**: where your email is handled. If they point at your web host's mail servers, that's another confirmation.

If your nameservers are Cloudflare, log in to Cloudflare, open the [DNS records](https://developers.cloudflare.com/dns/manage-dns-records/) page, and the A record's value is your real server's IP. Check it with the [IP checker](/tools/ip-checker).

## Step 3: confirm the platform

Run the [CMS detector](/tools/cms-detector). If it says Wix, Squarespace or Shopify, you don't have a separate host: everything is in that platform's account, and you log in there. If it says WordPress, the host from steps 1 and 2 is where the WordPress files and database live.

## Step 4: follow the paper trail

Once you have a likely company name, search every mailbox you've ever used (including old work addresses and your developer's) for:

- the company name, plus "invoice", "renewal", "welcome" or "your hosting account"
- "cPanel", "hPanel" or "Plesk" (control panel login emails)
- card or bank statements showing an annual charge from that company

Hosting is usually billed yearly, so the charge is easy to spot.

## Step 5: recover the account

If you find the company but not the login:

1. Use the host's "forgot password" with every email address you might have used.
2. If that fails, contact their support with proof of ownership. Domain ownership (you can change a DNS TXT record), invoices or the card used for payment usually work.
3. If a developer or agency set it up, ask them to transfer the account, or at least add you as an owner.

## Don't confuse the domain with the hosting

Your **domain** may be registered at a different company from your **hosting**. Run a [WHOIS lookup](/tools/whois-lookup) (or ICANN's own [lookup tool](https://lookup.icann.org/)) to see the registrar and the expiry date. If the domain expires, the site goes offline even if the hosting is paid, so make sure you control both. The difference is explained in [registrar vs host vs DNS provider](/guides/domain-registrar-vs-web-host-vs-dns-provider).

## Once you're back in

Write down the host, the registrar, the DNS provider and the login email in a password manager, and make sure the renewal emails go to an address you check. That's the step that would have avoided all this.`,
    faqs: [
      { q: "Can my hosting company and domain registrar be different?", a: "Yes, and it's very common. The registrar holds the domain name, and the host runs the server. You need access to both." },
      { q: "My site shows Cloudflare. Where are my files?", a: "On your origin server. Log in to Cloudflare, open DNS, and the A record (or CNAME) for your domain shows the server's IP or hostname. Look that up to find the host." },
      { q: "What if a former developer controls the hosting account?", a: "Ask them to transfer it. If they won't, the hosting company can often help if you prove you own the domain, but the process varies by provider." },
    ],
    related: [
      { label: "Registrar vs host vs DNS provider", href: "/guides/domain-registrar-vs-web-host-vs-dns-provider" },
      { label: "Find the real host behind Cloudflare", href: "/guides/website-behind-cloudflare-find-real-host" },
      { label: "How to choose web hosting", href: "/guides/best-web-hosting-for-beginners" },
      { label: "WHOIS lookup", href: "/tools/whois-lookup" },
      { label: "Host checker", href: "/" },
    ],
    outbound: [ext("ICANN — Registrants' benefits and responsibilities", "https://www.icann.org/resources/pages/benefits-2013-09-16-en")],
  }),

  guide({
    path: "/guides/domain-registrar-vs-web-host-vs-dns-provider",
    title: "Domain Registrar vs Web Host vs DNS Provider, Explained",
    description: "A website involves up to four companies: registrar, DNS provider, web host and email host. See what each does and how to tell which one is which.",
    h1: "Domain registrar vs web host vs DNS provider",
    intro: "A website can involve four different companies: the registrar that sold the domain, the DNS provider that answers lookups, the web host that runs the server, and the email host. Mixing them up is the most common reason hosting lookups seem to give wrong answers.",
    keywords: ["domain registrar vs web host", "who is my dns provider", "registrar vs hosting"],
    body: `## The four roles

| Role | What it does | How to find it |
|---|---|---|
| Registrar | Sells and renews the domain name; holds ownership records ([ICANN-accredited](https://lookup.icann.org/)) | [WHOIS lookup](/tools/whois-lookup), "Registrar" field |
| DNS provider | Answers "what IP is this domain?" for the whole internet | [DNS lookup](/tools/dns-lookup), NS records |
| Web host | Runs the server that serves the website | [Host checker](/) (IP owner), headers, CNAMEs |
| Email host | Receives and sends mail for the domain | DNS lookup, MX records |

One company can play all four roles. If you buy a domain and a hosting plan from Hostinger and use its email, Hostinger does everything. But each role can also be a different company.

![Diagram of the four roles behind one domain: the registrar sells and renews the domain (found with WHOIS), the DNS provider answers lookups (NS records), the web host runs the server (IP owner), and the email host receives mail (MX records).](/images/guides/domain-registrar-vs-web-host-vs-dns-provider.webp "Four separate jobs, each found with a different lookup."){1500x700}

## A common real-world setup

- Domain registered at **[Namecheap](/hosts/namecheap)** (cheap renewals)
- DNS on **[Cloudflare](/hosts/cloudflare)** (fast and free, with a proxy in front)
- Website hosted on **[DigitalOcean](/hosts/digitalocean)** or a managed WordPress host
- Email on **Google Workspace**

In this setup, WHOIS says Namecheap, the nameservers say Cloudflare, a basic host checker also says Cloudflare (because of the proxy), and MX says Google. None of these is the web host. Only the origin server, hidden behind Cloudflare, is.

## Why nameservers are a weak hosting signal

When you register a domain, the registrar points it at its own free DNS by default: \`domaincontrol.com\` for [GoDaddy](/hosts/godaddy), \`registrar-servers.com\` for [Namecheap](/hosts/namecheap), \`ui-dns.*\` for [IONOS](/hosts/ionos). Many owners never change this and simply add an A record pointing at a host somewhere else. So a lookup that shows GoDaddy nameservers is telling you where the DNS is managed, nothing more. Always check who owns the IP address in the A record too.

## Why it matters

- **Moving a website** means changing the web host and then updating DNS (step by step in our [migration guide](/guides/how-to-move-a-website-to-a-new-host)). The domain usually stays at the registrar.
- **Transferring a domain** means changing registrars. The website doesn't have to move at all.
- **Expired domain vs expired hosting** (see ICANN's [registrant rights and responsibilities](https://www.icann.org/resources/pages/benefits-2013-09-16-en)): if the domain lapses, the whole site and its email stop working, even with hosting paid up. If hosting lapses, the site goes down but the domain is still yours.
- **Reporting abuse**: content problems go to the web host; domain problems such as phishing domains go to the registrar.

## Quick test on any domain

1. [WHOIS](/tools/whois-lookup): note the registrar and the nameservers.
2. [DNS lookup](/tools/dns-lookup): note the A, CNAME and MX records.
3. [Host checker](/): note the IP owner.
4. [HTTP headers](/tools/http-headers): look for a host signature if step 3 shows a CDN.

Four lookups, four answers, one for each role.`,
    faqs: [
      { q: "Can I keep my domain and change my web host?", a: "Yes. Point the domain's DNS records at the new host and leave the registration where it is. Only the A/CNAME (and possibly MX) records change." },
      { q: "Do I need to transfer my domain when I change hosts?", a: "No. A domain transfer only changes the registrar. Moving your website just requires updating DNS." },
      { q: "Is Cloudflare a registrar, a DNS provider or a host?", a: "It can be all three: Cloudflare Registrar sells domains at cost, Cloudflare DNS is a DNS provider, and Pages/Workers host sites. Most people use it as a DNS provider and proxy in front of another host." },
    ],
    related: [
      { label: "Where is my website hosted?", href: "/guides/find-who-hosts-your-own-website" },
      { label: "DNS records explained", href: "/guides/dns-records-explained" },
      { label: "How to move a website to a new host", href: "/guides/how-to-move-a-website-to-a-new-host" },
      { label: "What is web hosting?", href: "/guides/what-is-web-hosting" },
    ],
    outbound: [ext("ICANN — Registrants' benefits and responsibilities", "https://www.icann.org/resources/pages/benefits-2013-09-16-en")],
  }),

  guide({
    path: "/guides/what-is-an-asn-and-ip-owner",
    title: "What Is an ASN? IP Ownership and Hosting Lookups Explained",
    description: "Autonomous system numbers (ASNs) identify the network behind an IP address. Learn how hosting checkers use them and when they mislead.",
    h1: "What is an ASN, and how does it identify a web host?",
    intro: "An ASN (autonomous system number) is the ID of a network that routes traffic on the internet: an ISP, a cloud, a CDN or a hosting company. Every server IP belongs to one, which is why the ASN is the backbone of every hosting lookup, including ours.",
    keywords: ["what is an asn", "asn lookup hosting", "ip owner lookup"],
    body: `## Autonomous systems in one paragraph

The internet is a network of networks. Each independently run network, called an autonomous system, announces the IP address blocks it's responsible for to its neighbours using a routing protocol called [BGP](https://www.cloudflare.com/learning/security/glossary/what-is-bgp/). To do that it needs a globally unique number, the ASN, issued by one of the five regional internet registries (ARIN, RIPE NCC, APNIC, LACNIC and AFRINIC), which receive their number pools from [IANA](https://www.iana.org/numbers). When you look up "who owns this IP", you're really asking which autonomous system announces it and which organisation that ASN is registered to.

![Diagram: an IP address belongs to an IP block, the block is announced by an autonomous system (shown as AS64500), and the AS is registered to an organisation. Regional internet registries (ARIN, RIPE NCC, APNIC, LACNIC, AFRINIC) issue the blocks and ASNs.](/images/guides/what-is-an-asn-and-ip-owner.webp "From a single IP address to the organisation behind it. Values shown are reserved documentation numbers."){1500x675}

## Examples you'll see in lookups

| ASN | Organisation | What it usually means |
|---|---|---|
| AS13335 | Cloudflare | CDN/proxy in front of the real host |
| AS16509 | Amazon | AWS |
| AS15169 / AS396982 | Google | Google Cloud (also SiteGround, Kinsta origins) |
| AS8075 | Microsoft | Azure |
| AS14061 | DigitalOcean | VPS (Droplets) |
| AS24940 | Hetzner | Dedicated/cloud servers in Germany/Finland |
| AS16276 | OVH | OVHcloud hosting and servers |
| AS47583 | Hostinger | Hostinger hosting |
| AS46606 | Unified Layer | Bluehost / HostGator shared hosting |
| AS54113 | Fastly | CDN (also GitHub Pages) |

Our [provider reference](/hosts) has the full list with nameservers and headers.

## How a host checker uses the ASN

1. Resolve the domain to an IP address with DNS.
2. Look up the IP in a routing and registry dataset to get the ASN and organisation.
3. Map the organisation to a hosting brand where possible ("Unified Layer" → Bluehost/HostGator, "The Constant Company" → Vultr).
4. Add context from nameservers and headers.

Step 3 is where naive tools go wrong. The registered organisation name is often a parent company, an old name or a legal entity rather than the brand you'd recognise.

## When the ASN misleads

- **CDNs**: a Cloudflare, Fastly or Akamai ASN only identifies the edge network ([here's how to see past it](/guides/website-behind-cloudflare-find-real-host)).
- **Hosts built on clouds**: SiteGround, Kinsta, WP Engine and countless SaaS products rent capacity from Google, AWS or Azure, so the ASN names the cloud. The [provider fingerprints](/hosts) list the headers that reveal those hosts.
- **Resellers**: small hosting companies often rent servers from Hetzner, OVH or a data centre and sell plans under their own brand. The ASN shows the upstream provider.
- **Anycast**: CDNs announce the same IP from many locations at once, so "server location" for those addresses is the nearest edge, not a single data centre.

## Checking an ASN yourself

Any regional registry's RDAP service, or ICANN's [registration data lookup](https://lookup.icann.org/), will show the network block and organisation for an IP, and our [IP checker](/tools/ip-checker) shows the ASN, organisation and approximate location together. For a list of everything on a given server, use [reverse IP lookup](/tools/reverse-ip-lookup).`,
    faqs: [
      { q: "Is an ASN the same as an IP address?", a: "No. An ASN identifies a network; that network announces many IP addresses. One ASN can cover millions of IPs." },
      { q: "Can a hosting company have more than one ASN?", a: "Yes. Large providers like Amazon, Google, Akamai and GoDaddy use several ASNs for different regions or business units." },
      { q: "Why does the IP owner name not match the hosting brand?", a: "Registry records hold the legal entity, which may be a parent company (Newfold Digital), an old name or an upstream data centre the brand rents from." },
    ],
    related: [
      { label: "Hosting provider fingerprints", href: "/hosts" },
      { label: "IP checker", href: "/tools/ip-checker" },
      { label: "How to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
    ],
    outbound: [ext("RIPE NCC — Autonomous System Numbers", "https://www.ripe.net/manage-ips-and-asns/as-numbers/"), ext("Cloudflare — What is an autonomous system?", "https://www.cloudflare.com/learning/network-layer/what-is-an-autonomous-system/")],
  }),

  guide({
    path: "/guides/how-to-tell-what-cms-a-website-uses",
    title: "What CMS Is This Site Using? 6 Ways to Check by Hand",
    description: "Identify whether a site runs WordPress, Shopify, Wix, Squarespace, Webflow or a JavaScript framework using page source, headers and URLs.",
    h1: "What CMS is this website using? How to check",
    intro: "Most content management systems leave clear fingerprints in a page's HTML, URLs and HTTP headers. Our CMS detector checks them automatically, but you can verify any result by hand in about a minute. Here's what to look for.",
    keywords: ["what cms is this site", "whatcms", "what cms", "check website cms"],
    body: `## Fastest way

Paste the URL into the [CMS detector](/tools/cms-detector). It fetches the page and checks the fingerprints below. If you want to confirm the answer, or the detector says "unknown", work through the manual checks.

![Decision flowchart for identifying a CMS: check for a generator meta tag, then platform URL paths such as /wp-content/ or cdn.shopify.com, then platform HTTP headers, then platform DNS records. If none match, the site is probably a custom or headless build.](/images/guides/how-to-tell-what-cms-a-website-uses.webp "Work down the checks until one matches."){1500x900}

## 1. The generator meta tag

Open the page, press **Ctrl+U** (or **Cmd+Option+U** on a Mac) to view the source, and search for \`generator\`:

\`\`\`
<meta name="generator" content="WordPress 6.7" />
\`\`\`

WordPress, Joomla, Drupal, Ghost, Hugo, Wix and many site builders add this tag by default. Some owners remove it for security reasons, so a missing tag doesn't rule anything out.

## 2. Telltale URL paths

| You see in the source | Platform |
|---|---|
| \`/wp-content/\`, \`/wp-includes/\`, \`/wp-json/\` | WordPress |
| \`cdn.shopify.com\`, \`/cdn/shop/\` | Shopify |
| \`static.wixstatic.com\`, \`parastorage.com\` | Wix |
| \`static1.squarespace.com\` | Squarespace |
| \`assets.website-files.com\` or \`cdn.prod.website-files.com\` | Webflow |
| \`/sites/default/files/\` | Drupal |
| \`/media/jui/\` or \`/components/com_\` | Joomla |
| \`/_next/static/\` | Next.js (a framework, not a CMS) |

## 3. HTTP headers

The [HTTP header checker](/tools/http-headers) often answers the question outright (and the same headers help with [finding the host](/guides/how-to-find-where-a-website-is-hosted)): \`x-powered-by: WP Engine\`, \`powered-by: Shopify\`, \`server: Pepyaka\` (Wix), \`server: Squarespace\`, \`x-drupal-cache\`, or a \`link: <.../wp-json/>; rel="https://api.w.org/"\` header on WordPress sites.

## 4. Platform-specific URLs

Try adding these to the domain:

- \`/wp-login.php\` or \`/wp-json/\`: WordPress answers both (\`/wp-json/\` is the [WordPress REST API](https://developer.wordpress.org/rest-api/)).
- \`/admin\`: on a Shopify store this redirects to a Shopify login.
- \`/ghost/\`: the Ghost admin login.
- \`/user/login\`: common on Drupal.

Only request public pages, never try to log in, and don't run automated scans against sites you don't own.

## 5. Cookies and scripts

[Browser developer tools](https://developer.chrome.com/docs/devtools/) (F12 → Application → Cookies) show cookies like \`wordpress_test_cookie\`, \`_shopify_y\` or \`XSRF-TOKEN\` (Laravel). The Network tab shows which platform's scripts load.

## 6. DNS and hosting

The platform often is the host. A \`shops.myshopify.com\` CNAME, \`wixdns.net\` nameservers or Squarespace's A records settle it. Check with the [DNS lookup](/tools/dns-lookup) or the fingerprint pages for [Shopify](/hosts/shopify), [Wix](/hosts/wix) and [Squarespace](/hosts/squarespace).

## When there's no CMS

According to [W3Techs](https://w3techs.com/technologies/overview/content_management), WordPress still powers the largest share of sites with a known CMS, but a growing number of sites are built with JavaScript frameworks (Next.js, Nuxt, Astro, SvelteKit) and pull content from a headless CMS like Contentful, Sanity or Strapi over an API. In that case the page won't show a traditional CMS. Look for API calls to the headless CMS's domain in the Network tab instead.

## WordPress: finding the theme and plugins

For WordPress, the theme folder appears in stylesheet URLs: \`/wp-content/themes/<theme-name>/style.css\`. Opening that \`style.css\` usually shows the theme's name and author in a comment at the top. Plugin folders appear as \`/wp-content/plugins/<plugin-name>/\`.`,
    faqs: [
      { q: "Can a website hide its CMS?", a: "Partly. Owners can remove generator tags and version numbers, but URL structures like /wp-content/ or cdn.shopify.com are hard to hide without changing platforms." },
      { q: "What is the most common CMS?", a: "WordPress, by a wide margin. W3Techs' usage surveys put it on over 40% of all websites." },
      { q: "Is Next.js a CMS?", a: "No. Next.js is a React framework. Sites built with it often get their content from a separate headless CMS." },
    ],
    related: [
      { label: "CMS detector", href: "/tools/cms-detector" },
      { label: "HTTP header checker", href: "/tools/http-headers" },
      { label: "Website builder fingerprints (Shopify, Wix, Squarespace)", href: "/hosts" },
    ],
    outbound: [ext("W3Techs — CMS usage statistics", "https://w3techs.com/technologies/overview/content_management")],
  }),

  guide({
    path: "/guides/dns-records-explained",
    title: "DNS Records Explained: A, AAAA, CNAME, MX, TXT, NS",
    description: "What each DNS record type does, how to read a DNS lookup, and which records matter when you're finding a host or moving a website.",
    h1: "DNS records explained, with real examples",
    intro: "DNS is the internet's address book: it turns a domain into the IP addresses and services behind it. A DNS lookup returns several record types, and each answers a different question. Here's how to read them.",
    keywords: ["dns records explained", "a record vs cname", "mx record", "txt record"],
    body: `## The records you'll see most

| Type | Answers | Example value |
|---|---|---|
| A | Which IPv4 address serves this name? | \`203.0.113.10\` |
| AAAA | Which IPv6 address serves this name? | \`2001:db8::10\` |
| CNAME | This name is an alias of which other name? | \`shops.myshopify.com\` |
| MX | Which servers accept email for this domain? | \`10 mx1.example-mail.com\` |
| TXT | Free-form text, used for verification and email security | \`v=spf1 include:_spf.google.com ~all\` |
| NS | Which servers are authoritative for this domain's DNS? | \`ada.ns.cloudflare.com\` |
| CAA | Which certificate authorities may issue SSL for this domain? ([RFC 8659](https://www.rfc-editor.org/rfc/rfc8659)) | \`0 issue "letsencrypt.org"\` |
| SOA | Administrative info for the zone | primary NS, serial, timers |

Run any domain through our [DNS lookup](/tools/dns-lookup) to see these live.

![Diagram of DNS resolution: the browser asks a recursive resolver; the resolver asks the root servers, then the .com TLD servers, then the domain's authoritative nameserver, which returns the A record (203.0.113.10); the answer goes back to the browser.](/images/guides/dns-records-explained.webp "How a resolver walks from the root to the authoritative nameserver."){1500x750}

## A and AAAA: where the website is

These are what a browser uses to connect. Look up the A record's IP with the [IP checker](/tools/ip-checker) and you have the network owner ([what an ASN is](/guides/what-is-an-asn-and-ip-owner)), which is the core of a [hosting lookup](/guides/how-to-find-where-a-website-is-hosted).

## CNAME: the platform giveaway

A CNAME says "this name is really that other name". Platforms ask customers to point \`www\` at a hostname they control, so CNAMEs often name the platform outright: \`*.wpenginepowered.com\`, \`ext-cust.squarespace.com\`, \`cname.vercel-dns.com\`, \`<user>.github.io\`. A CNAME can't sit at the root of a domain (\`example.com\` itself) alongside other records. That's why platforms also publish A records for the apex, and why some DNS providers offer "CNAME flattening" or ALIAS records.

## MX: where email goes

MX records have a priority number (lower is tried first) and a mail server name. \`aspmx.l.google.com\` is Google Workspace, \`*.mail.protection.outlook.com\` is Microsoft 365, and a host's own mail server suggests email bundled with a hosting plan.

## TXT: verification and email security

TXT records hold several kinds of value:

- **SPF** (\`v=spf1 ...\`, defined in [RFC 7208](https://www.rfc-editor.org/rfc/rfc7208)) lists who may send mail for the domain. Its \`include:\` entries often name the web host, the email provider and marketing tools.
- **[DMARC](https://dmarc.org/overview/)** lives at \`_dmarc.example.com\` (\`v=DMARC1; p=...\`) and tells receivers what to do with mail that fails checks.
- **DKIM** keys live at \`<selector>._domainkey.example.com\`.
- **Site verification** tokens for Google Search Console, Microsoft and others show which services the owner uses.

## NS: who controls the DNS

Nameservers decide who can change all the records above, and they're often not the web host (see [registrar vs host vs DNS provider](/guides/domain-registrar-vs-web-host-vs-dns-provider)). They're set at the registrar. If they point to Cloudflare, every other record is edited in Cloudflare; if they're the registrar's defaults, records are edited at the registrar.

## TTL and propagation

Every record has a TTL (time to live) in seconds: how long resolvers may cache it. When you change a record, people whose resolver (your ISP's, or a public one like [Google Public DNS](https://developers.google.com/speed/public-dns)) cached the old value keep seeing it until the TTL runs out. That delay is "DNS propagation". Before a planned move, lower the TTL to 300 seconds a day ahead, then raise it again afterwards. The [migration guide](/guides/how-to-move-a-website-to-a-new-host) uses exactly this trick.`,
    faqs: [
      { q: "What's the difference between an A record and a CNAME?", a: "An A record points a name directly to an IP address. A CNAME points a name to another name, which is then resolved to an IP." },
      { q: "How long does DNS propagation take?", a: "As long as the old record's TTL, in practice. With a 300-second TTL, most users see a change within minutes; with a 24-hour TTL it can take a day." },
      { q: "Can I have a CNAME on my root domain?", a: "Not alongside other records by the DNS standard. Use the A records your platform provides, or an ALIAS/flattened CNAME if your DNS provider supports it." },
    ],
    related: [
      { label: "DNS lookup", href: "/tools/dns-lookup" },
      { label: "Registrar vs host vs DNS provider", href: "/guides/domain-registrar-vs-web-host-vs-dns-provider" },
      { label: "How to move a website to a new host", href: "/guides/how-to-move-a-website-to-a-new-host" },
    ],
    outbound: [ext("Cloudflare — DNS record types", "https://www.cloudflare.com/learning/dns/dns-records/"), ext("RFC 1035 — Domain names", "https://www.rfc-editor.org/rfc/rfc1035")],
  }),

  guide({
    path: "/guides/how-to-move-a-website-to-a-new-host",
    title: "How to Move a Website to a New Host Without Downtime",
    description: "A step-by-step checklist for migrating a website to a new host: backups, lowering DNS TTL, testing before switching, email, SSL and verification.",
    h1: "How to move a website to a new host without downtime",
    intro: "Most migration problems come from changing DNS before the new server is ready, or forgetting about email. Done in the right order, you can move a site with no downtime. This is the checklist I follow.",
    keywords: ["move website to new host", "website migration checklist", "change web hosting"],
    body: `## Before you start: take inventory

Run the domain through our tools and write down the current setup (if you don't know who your host is, start with [where is my website hosted?](/guides/find-who-hosts-your-own-website)):

1. [Host checker](/): the current host and IP.
2. [DNS lookup](/tools/dns-lookup): every A, AAAA, CNAME, MX and TXT record. Screenshot or copy them all.
3. [WHOIS](/tools/whois-lookup): the registrar, the nameservers and the domain expiry date.
4. [SSL checker](/tools/ssl-checker): who issued the certificate and when it expires.
5. [CMS detector](/tools/cms-detector): the platform, which decides the migration method.

![Six-step migration timeline: lower the DNS TTL a day before, back up files, database and email, copy the site and test it through the hosts file, switch the DNS A or CNAME records, issue SSL on the new host, then wait a week before cancelling the old plan.](/images/guides/how-to-move-a-website-to-a-new-host.webp "The order matters: DNS changes only after the new server has been tested."){1500x588}

## Step 1: lower the TTL (a day ahead)

At your current DNS provider, set the TTL of the A/AAAA/CNAME records for the root and \`www\` to 300 seconds. Wait at least as long as the old TTL (often 1 to 24 hours) so caches expire. When you switch later, the change will spread in minutes.

## Step 2: back up everything

- Website files (for WordPress: the whole site folder, especially \`wp-content\`).
- Database export (\`.sql\`).
- Email, if it's hosted with your current web host. More on that below.
- Any cron jobs, redirects (\`.htaccess\` or server config) and environment settings.

Keep a copy off both servers.

## Step 3: set up the new host and copy the site

Create the site on the new host, upload the files and import the database. For WordPress, a migration plugin or the new host's free migration service handles the database search-and-replace for you. Update config files (\`wp-config.php\`, \`.env\`) with the new database credentials.

## Step 4: test before touching DNS

Preview the site on the new server without changing public DNS:

- Use the host's temporary URL or preview domain, or
- Edit your computer's **[hosts file](https://en.wikipedia.org/wiki/Hosts_%28file%29)** to point the domain at the new IP: \`203.0.113.10 example.com www.example.com\` (\`/etc/hosts\` on Mac/Linux, \`C:\\Windows\\System32\\drivers\\etc\\hosts\` on Windows).

Click through key pages, forms, checkout and logins. Check that the PHP version meets [WordPress's current requirements](https://wordpress.org/about/requirements/) (if you use WordPress) and that file permissions match. If the new host gave you a different IP for a service like SFTP or a database you're connecting to remotely, run a [port checker](/tools/port-checker) against it first — a closed port usually means a firewall rule, not a bad hosts-file edit.

## Step 5: plan email separately

If your mailboxes live on the old host, moving the website doesn't have to move email. Either leave the MX records alone and keep a small mail plan, or set up mailboxes at the new provider and migrate messages (IMAP sync) before changing MX. Many people move email to Google Workspace or Microsoft 365 at this point.

## Step 6: switch DNS

Update the A (and AAAA, if any) records, or the CNAME, to the new server. Google's guidance on [changing hosting](https://developers.google.com/search/docs/crawling-indexing/site-move-no-url-changes) confirms that a host move without URL changes doesn't need any special handling in Search Console. If you're changing nameservers instead, recreate every record at the new DNS provider first. Missing TXT and MX records are the classic way email silently breaks.

## Step 7: SSL and verification

Issue the certificate on the new host (most do it automatically with [Let's Encrypt](https://letsencrypt.org/how-it-works/) once DNS points there). Then verify:

- [DNS lookup](/tools/dns-lookup) shows the new IP.
- [Host checker](/) shows the new provider.
- [SSL checker](/tools/ssl-checker) shows a valid certificate for both the root domain and \`www\`.
- [HTTP headers](/tools/http-headers) return 200 and your redirects still work.
- A [website down checker](/tools/website-down-checker) confirms the site answers from outside your own network and DNS cache, which is the only way to be sure what everyone else is actually seeing.

## Step 8: wait, then cancel

Keep the old hosting running for at least a week. Check the old server's access logs: when traffic stops, everyone has the new DNS. Raise the TTL back to an hour or more, then cancel the old plan, but only after you've downloaded a final backup.`,
    faqs: [
      { q: "Will moving hosts hurt my SEO?", a: "Not if URLs stay the same, the site stays up and it's at least as fast. A change of IP or host on its own doesn't affect rankings." },
      { q: "Do I need to move my domain too?", a: "No. Changing hosts only means updating DNS records. The domain can stay with its current registrar." },
      { q: "How long does a website migration take?", a: "For a typical small site, an hour or two of work plus the TTL wait. Large stores or sites with lots of email take longer." },
    ],
    related: [
      { label: "DNS records explained", href: "/guides/dns-records-explained" },
      { label: "Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" },
      { label: "How to choose web hosting", href: "/guides/best-web-hosting-for-beginners" },
    ],
    outbound: [ext("WordPress.org — Moving WordPress", "https://developer.wordpress.org/advanced-administration/upgrade/migrating/"), ext("Let's Encrypt — How it works", "https://letsencrypt.org/how-it-works/")],
  }),

  guide({
    path: "/guides/what-is-web-hosting",
    title: "What Is Web Hosting? How It Works, Explained Simply",
    description: "What web hosting is, what actually happens when someone visits your site, the main types of hosting, and what you're paying for.",
    h1: "What is web hosting? A plain-English explanation",
    intro: "Web hosting is renting a computer (a server) that's always on and connected to the internet, so your website's files and database can be reached by anyone, any time. Here's what happens behind the scenes, and what the different kinds of hosting actually give you.",
    keywords: ["what is web hosting", "web hosting explained", "how web hosting works"],
    body: `## What happens when someone visits your site

1. A visitor types \`example.com\`.
2. Their device asks DNS for the domain's IP address. Your DNS records answer with your server's IP. (See [DNS records explained](/guides/dns-records-explained).)
3. The browser connects to that IP over HTTPS, which needs a valid SSL certificate on the server (check any site's with the [SSL checker](/tools/ssl-checker)).
4. The web server software ([Apache](https://httpd.apache.org/), [Nginx](https://nginx.org/) or LiteSpeed) receives the request. For a static site it returns a file; for WordPress it runs [PHP](https://www.php.net/), which queries a MySQL/MariaDB database to build the page.
5. The HTML, CSS, JavaScript and images travel back to the browser, often via a [CDN](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/) that caches copies near the visitor.

Hosting is everything from step 3 onwards: the hardware, the network, the server software and someone keeping it all running.

![Diagram of a website visit: the visitor's device asks DNS for the IP address, sends the request (optionally through a CDN that serves cached copies), and the web host's server answers using its web server software, application code and database.](/images/guides/what-is-web-hosting.webp "Hosting is the right-hand side of this picture."){1500x650}

## What you're paying for

- **Compute**: CPU and memory to run your site's code.
- **Storage**: disk space for files, databases and backups (SSD or NVMe on modern plans).
- **Bandwidth**: data transferred to visitors.
- **Management**: security patches, backups, monitoring and support. This is the biggest difference between plan types.
- **Extras**: free SSL, email accounts, a control panel (cPanel, hPanel, Plesk), staging sites and a CDN.

## The main types

| Type | You get | You manage | Typical fit |
|---|---|---|---|
| Shared | A slice of a server shared with many sites | Just your site | Small sites, blogs, first projects |
| Managed WordPress | WordPress tuned and maintained for you | Content and plugins | Business WordPress sites |
| VPS / cloud server | A virtual server with dedicated resources | The OS and software (unless managed) | Growing sites, custom apps |
| Dedicated | A whole physical machine | Everything | High traffic, special requirements |
| Platform / builder | Shopify, Wix, Squarespace: site and hosting in one | Content only | Stores and simple sites without code |
| Static / frontend | Vercel, Netlify, GitHub Pages, Cloudflare Pages | Your code in Git | Developer-built static and JS sites |

There's a deeper comparison in [shared vs VPS vs cloud hosting](/guides/shared-vs-vps-vs-cloud-hosting).

## Hosting vs domain

A domain is the name; hosting is the server. You buy the domain from a registrar and point its DNS at your host. They can be the same company or different ones, and both need renewing. [Registrar vs host vs DNS provider](/guides/domain-registrar-vs-web-host-vs-dns-provider) explains the split.

## Can you host a website yourself?

Technically, yes: any computer running web server software can serve a site. In practice, home connections have dynamic IPs, limited upload speed, and often terms that forbid running servers. A cheap shared plan or a free static host is more reliable for almost everyone.

## How to see what hosting a site uses

Curious what a site you admire runs on? Our [host checker](/) shows its hosting provider, IP and server location, and the [provider fingerprints](/hosts) explain what each result means.`,
    faqs: [
      { q: "Do I need hosting if I have a domain?", a: "Yes, unless you only want email or a parked page. The domain is the address; hosting is where the website actually runs." },
      { q: "Is free hosting any good?", a: "For static sites, free tiers from GitHub Pages, Netlify, Vercel or Cloudflare Pages are excellent. Free PHP/WordPress hosting usually comes with ads, limits or poor reliability." },
      { q: "What's the difference between web hosting and a CDN?", a: "Hosting runs the server that generates your site. A CDN keeps cached copies on servers around the world so pages load faster, but it still needs a host behind it." },
    ],
    related: [
      { label: "Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" },
      { label: "How to choose web hosting", href: "/guides/best-web-hosting-for-beginners" },
      { label: "Registrar vs host vs DNS provider", href: "/guides/domain-registrar-vs-web-host-vs-dns-provider" },
    ],
    outbound: [ext("MDN — How the web works", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works"), ext("Cloudflare — What is an origin server?", "https://www.cloudflare.com/learning/cdn/glossary/origin-server/")],
  }),

  guide({
    path: "/guides/shared-vs-vps-vs-cloud-hosting",
    title: "Shared vs VPS vs Cloud Hosting: Which Do You Need?",
    description: "How shared, VPS, cloud and managed hosting differ in performance, control, price and effort, with signs it's time to upgrade.",
    h1: "Shared vs VPS vs cloud hosting: which do you need?",
    intro: "The real difference between hosting types isn't speed, it's who shares the server and who's responsible for running it. Pick based on your traffic, your budget and how much server work you're willing to do.",
    keywords: ["shared vs vps hosting", "vps vs cloud hosting", "types of web hosting"],
    body: `## Side by side

| | Shared | VPS | Cloud (IaaS) | Managed (WordPress/app) |
|---|---|---|---|---|
| Resources | Shared with many sites | Guaranteed CPU/RAM slice | Scalable on demand | Allocated and tuned by host |
| Root access | No | Yes | Yes | No |
| Who patches the server | Host | You (unless managed VPS) | You | Host |
| Scaling | Upgrade the plan | Resize the server | Add/resize instances | Upgrade the plan |
| Effort | Lowest | Medium to high | High | Low |
| Typical price | A few dollars a month | ~$5–40/month | Usage-based | ~$15–100+/month |

Prices vary a lot by provider and promotion. Treat these as ranges, and always check the renewal price, not just the first-term price.

![Side-by-side diagram: shared hosting puts many sites on one server with shared CPU; a VPS splits a server into virtual machines with guaranteed resources; cloud hosting uses a load balancer in front of several servers and a managed database.](/images/guides/shared-vs-vps-vs-cloud-hosting.webp "Who shares the hardware is the real difference between the three."){1500x675}

## Shared hosting

Your site runs on a server alongside many others, managed through a control panel such as cPanel or hPanel. The host handles updates and security. The catch is that you share CPU, memory and disk I/O: if a neighbour gets a traffic spike or runs heavy code, your site can slow down. Hosts enforce per-account limits, which is the usual reason for "resource limit reached" errors.

You can often spot shared hosting from outside: a [reverse IP lookup](/tools/reverse-ip-lookup) shows many unrelated domains on the same IP.

## VPS hosting

A virtual private server is a virtual machine with its own guaranteed resources and root access. You choose the OS, web server, PHP version and caching. With that freedom comes responsibility: unless you buy a managed VPS, security patches, backups and firewall rules are yours to handle. Panels like Cloudways, RunCloud or Ploi can take much of that work off your hands on top of providers like [DigitalOcean](/hosts/digitalocean), [Vultr](/hosts/vultr) or [Hetzner](/hosts/hetzner).

## Cloud hosting

"Cloud" (see [NIST's definition of cloud computing](https://csrc.nist.gov/pubs/sp/800/145/final)) covers platforms like [AWS](/hosts/amazon-web-services), [Google Cloud](/hosts/google-cloud) and [Azure](/hosts/microsoft-azure), where you assemble servers, load balancers, databases and storage and pay for what you use. It's the most flexible option and can scale furthest, but costs are harder to predict and the setup takes real skill. Many "cloud hosting" plans from consumer hosts are actually managed VPS or shared plans running on cloud hardware.

## Managed hosting

Managed WordPress hosts ([Kinsta](/hosts/kinsta), [WP Engine](/hosts/wp-engine), [SiteGround](/hosts/siteground) and others) and app platforms ([Vercel](/hosts/vercel), [Netlify](/hosts/netlify), Render) sit in the middle: the provider runs and tunes the infrastructure and you deploy your site. You pay more for less control and less work.

## Signs you've outgrown your plan

- Frequent "resource limit" errors or 503s during traffic peaks.
- Slow admin pages even with caching enabled.
- You need software the host won't install (Node.js, Redis, a specific PHP extension).
- Backups or restores are slow or unreliable.

Before upgrading (or [moving to a new host](/guides/how-to-move-a-website-to-a-new-host)), check the basics: a caching plugin, optimised images and a [CDN](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/) often fix speed problems on shared hosting without changing plans.

## Which should you choose?

- **First site, blog or portfolio**: shared hosting or a free static host.
- **Business WordPress site that must stay fast**: managed WordPress.
- **Developer with custom stack needs**: a VPS (managed or with a panel).
- **App with spiky or large traffic and an ops-capable team**: cloud.`,
    faqs: [
      { q: "Is VPS hosting faster than shared hosting?", a: "Usually, because resources are guaranteed rather than shared, but a well-cached site on good shared hosting can outperform a badly configured VPS." },
      { q: "Is cloud hosting the same as VPS?", a: "Not quite. A VPS is a single virtual server. Cloud platforms let you build with many servers and services and scale them on demand, although a single cloud instance is effectively a VPS." },
      { q: "Can I move from shared hosting to a VPS later?", a: "Yes. It's a normal migration: copy files and database, test, then update DNS. See our migration checklist." },
    ],
    related: [
      { label: "What is web hosting?", href: "/guides/what-is-web-hosting" },
      { label: "How to move a website to a new host", href: "/guides/how-to-move-a-website-to-a-new-host" },
      { label: "How to choose web hosting", href: "/guides/best-web-hosting-for-beginners" },
    ],
    outbound: [ext("Cloudflare — What is cloud computing?", "https://www.cloudflare.com/learning/cloud/what-is-the-cloud/")],
  }),

  guide({
    path: "/guides/best-web-hosting-for-beginners",
    title: "How to Choose Web Hosting as a Beginner: A Checklist",
    description: "A practical checklist for choosing your first web host: renewal prices, backups, support, location, limits and red flags to avoid.",
    h1: "How to choose web hosting as a beginner",
    intro: "There's no single best host. There's the best fit for your site, budget and skills. This checklist covers what actually matters for a first website, and the fine print that catches most beginners out.",
    keywords: ["best web hosting for beginners", "how to choose web hosting", "web hosting checklist"],
    affiliate: true,
    body: `## First, decide what you're building

- **A store**: consider a hosted platform (Shopify, Wix, Squarespace) before regular hosting. Checkout, payments and security are handled for you.
- **A blog or business site on WordPress**: shared or managed WordPress hosting (check the host meets [WordPress's requirements](https://wordpress.org/about/requirements/)).
- **A static site or portfolio you build yourself**: free tiers on [GitHub Pages](/hosts/github-pages), [Netlify](/hosts/netlify), [Vercel](/hosts/vercel) or Cloudflare Pages are often enough.
- **An app with a custom backend**: a VPS or platform-as-a-service ([how those compare](/guides/shared-vs-vps-vs-cloud-hosting)).

![Decision tree for choosing first-time hosting: an online store suits a hosted store platform; a WordPress site suits shared or managed WordPress hosting; a static site suits GitHub Pages, Netlify or Vercel; a custom app suits a VPS or app platform.](/images/guides/best-web-hosting-for-beginners.webp "Start from what you're building, then compare plans with the checklist."){1500x700}

## The checklist

### 1. Renewal price, not the headline price
Intro prices often require paying several years upfront, and renewals can cost two to four times more. Compare the **renewal** monthly price over the term you'll actually stay.

### 2. Backups you can restore yourself
Look for automatic daily backups with one-click restore, and check how many days are kept. Keep your own copy too.

### 3. Free SSL and HTTPS by default
Every reputable host now includes free [Let's Encrypt](https://letsencrypt.org/) certificates with automatic renewal. Don't pay extra for basic SSL.

### 4. Server location near your visitors
If your audience is in India, a Mumbai or Singapore data centre beats a US one. Many hosts let you choose. Use our [IP checker](/tools/ip-checker) to see where competitors' sites are hosted.

### 5. Resource limits in the fine print
"Unlimited" plans still have CPU, memory, inode (file count) and process limits. Find the fair-use policy and look for numbers.

### 6. Support you can reach
Live chat or ticket support that's available in your time zone. Test it before buying with a pre-sales question and see how quickly and how well they answer.

### 7. A working control panel and staging
A clear panel (cPanel, hPanel, Plesk or the host's own) and a staging site for testing updates make life much easier.

### 8. Easy exit
Check that you can download full backups and that your domain isn't locked into the host ([why the registrar and host should be separate](/guides/domain-registrar-vs-web-host-vs-dns-provider)). Ideally, register the domain separately so you're never stuck.

## Red flags

- Domain registered in the host's name instead of yours: check with a [WHOIS lookup](/tools/whois-lookup).
- No clear refund period.
- Required multi-year prepayment for the advertised price, with no monthly option shown.
- No mention of backups, or backups only as a paid add-on with no restore option.
- Very old PHP versions as the default.

## Check before you buy

Look up a few sites hosted with the provider you're considering. Our [host checker](/) shows a site's host and server location, and the [SSL checker](/tools/ssl-checker) and [HTTP header checker](/tools/http-headers) show how well a site is configured. Ask in communities where real customers talk, and read recent reviews rather than year-old "top 10" lists.

## A note on our recommendation

We use and link to Hostinger as an affordable starting point for shared WordPress hosting. It ticks most of the boxes above, including free SSL, daily or weekly backups depending on plan, data centres in Asia, Europe and the Americas, and its own hPanel. It isn't the right choice for everyone, and the checklist matters more than any brand.`,
    faqs: [
      { q: "Should a beginner choose shared hosting or a VPS?", a: "Shared or managed hosting. A VPS gives more control but makes you responsible for security and maintenance." },
      { q: "Do I need to buy my domain from my host?", a: "No. Registering the domain separately (or at least in your own name) makes it easier to change hosts later." },
      { q: "Is free hosting OK for a first site?", a: "For a static site, yes. Platforms like GitHub Pages and Netlify are reliable and free. For WordPress, a low-cost paid plan is much more dependable than free PHP hosting." },
    ],
    related: [
      { label: "What is web hosting?", href: "/guides/what-is-web-hosting" },
      { label: "Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" },
      { label: "Hostinger fingerprints", href: "/hosts/hostinger" },
    ],
    outbound: [ext("Let's Encrypt", "https://letsencrypt.org/"), ext("ICANN — Registrant rights and responsibilities", "https://www.icann.org/resources/pages/benefits-2013-09-16-en")],
  }),
];

function guidesHubBody(): string {
  const groups: { title: string; paths: string[] }[] = [
    {
      title: "Find out who hosts a website",
      paths: [
        "/guides/how-to-find-where-a-website-is-hosted",
        "/guides/website-behind-cloudflare-find-real-host",
        "/guides/find-who-hosts-your-own-website",
        "/guides/what-is-an-asn-and-ip-owner",
        "/guides/how-to-tell-what-cms-a-website-uses",
      ],
    },
    {
      title: "Domains and DNS",
      paths: ["/guides/domain-registrar-vs-web-host-vs-dns-provider", "/guides/dns-records-explained"],
    },
    {
      title: "Choosing and changing hosting",
      paths: [
        "/guides/what-is-web-hosting",
        "/guides/shared-vs-vps-vs-cloud-hosting",
        "/guides/best-web-hosting-for-beginners",
        "/guides/how-to-move-a-website-to-a-new-host",
      ],
    },
  ];
  const byPath = new Map(GUIDE_ROUTES.map((g) => [g.path, g]));
  return groups
    .map(
      (grp) =>
        `## ${grp.title}\n\n${grp.paths
          .map((p) => byPath.get(p)!)
          .map((g) => `- **[${g.h1}](${g.path})**: ${g.description}`)
          .join("\n")}`,
    )
    .join("\n\n") +
    `\n\n## Reference\n\n- **[Hosting provider fingerprints](/hosts)**: how Cloudflare, AWS, Hostinger, Shopify and 20+ other providers show up in DNS, IP and header lookups.`;
}

export const GUIDES_HUB_ROUTE: RouteContent = {
  path: "/guides",
  title: "Blog: Web Hosting, DNS and Website Lookup Guides",
  description: "Practical guides on finding where a website is hosted, reading DNS records, identifying a CMS, choosing hosting and moving a site without downtime.",
  h1: "Blog: web hosting, DNS and website lookup guides",
  intro: "Practical, tool-backed guides on hosting, domains and DNS, written and maintained by Mudit Agarwal. Each one shows you how to check things yourself, then which of our free tools does it faster.",
  keywords: ["web hosting guides", "dns guides"],
  body: guidesHubBody(),
  sections: [],
  faqs: [],
  related: [],
  outbound: [],
  category: "guide",
  section: "guides",
  changefreq: "weekly",
  priority: "0.7",
  schemaType: "WebPage",
  datePublished: CONTENT_DATE,
  dateModified: CONTENT_DATE,
};
