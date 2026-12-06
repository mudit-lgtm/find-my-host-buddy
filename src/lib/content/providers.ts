// Hosting provider fingerprint pages (/hosts/<slug>) and the /hosts hub.
// Every signal listed here is a public, documented or widely observed pattern:
// ASN, DNS nameserver names, HTTP response headers, IP addresses and hostnames.
// Providers change infrastructure, so pages say "typical" and point to the tools.
import type { RouteContent } from "@/lib/seo/keywordMap";

export const CONTENT_DATE = "2026-12-05";

export type ProviderKind =
  | "CDN / reverse proxy"
  | "Cloud platform"
  | "VPS / cloud servers"
  | "Shared / managed hosting"
  | "Managed WordPress"
  | "Frontend / static hosting"
  | "Website builder / ecommerce";

export interface Provider {
  slug: string;
  name: string;
  kind: ProviderKind;
  /** Detection keywords used by the hosting checker (lib/hosting-providers.ts) */
  matches: string[];
  asns: { asn: string; org: string }[];
  nameservers: string[];
  headers: string[];
  addresses: string[];
  about: string;
  meaning: string;
  confirm: string;
  official: { label: string; href: string };
  faqs: { q: string; a: string }[];
}

export const PROVIDERS: Provider[] = [
  {
    slug: "cloudflare",
    name: "Cloudflare",
    kind: "CDN / reverse proxy",
    matches: ["Cloudflare"],
    asns: [{ asn: "AS13335", org: "Cloudflare, Inc." }],
    nameservers: ["<name>.ns.cloudflare.com (two per zone, e.g. ada / bob)"],
    headers: ["server: cloudflare", "cf-ray", "cf-cache-status"],
    addresses: ["*.pages.dev (Cloudflare Pages)", "*.workers.dev (Workers)"],
    about:
      "Cloudflare runs one of the largest reverse-proxy and CDN networks on the internet. When a site is \"orange-clouded\", visitors connect to a Cloudflare edge server, and Cloudflare forwards the request to the site's real server, called the origin.",
    meaning:
      "A Cloudflare result usually does not tell you where the website is actually hosted. It tells you the site sits behind Cloudflare's proxy. The origin could be a $3 shared plan, an AWS instance or a Kinsta WordPress server. The exception is sites built on Cloudflare Pages or Workers, where Cloudflare really is the host.",
    confirm:
      "Look at the response headers. `server: cloudflare` plus a `cf-ray` ID confirms the proxy. To guess the origin, check MX and TXT records (mail and SPF often point at the real hosting company), look for unproxied subdomains such as `mail.` or `cpanel.`, and read headers like `x-kinsta-cache` or `platform: hostinger` that some hosts add before Cloudflare passes the response on.",
    official: { label: "Cloudflare IP ranges", href: "https://www.cloudflare.com/ips/" },
    faqs: [
      { q: "Why does every host checker say my site is hosted by Cloudflare?", a: "Because your DNS points visitors at Cloudflare's proxy, and the proxy's IP is all a public lookup can see. Your files still live on your hosting provider's server. Turning the proxy off (grey cloud) would expose the origin IP, which is exactly what the proxy is designed to hide." },
      { q: "Can I find the real host of a site behind Cloudflare?", a: "Sometimes. Mail records, SPF includes, unproxied subdomains, historical DNS data and host-specific response headers often reveal it. If the owner has configured everything carefully, there may be no public trace, and that is by design." },
    ],
  },
  {
    slug: "amazon-web-services",
    name: "Amazon Web Services (AWS)",
    kind: "Cloud platform",
    matches: ["Amazon Web Services (AWS)"],
    asns: [
      { asn: "AS16509", org: "Amazon.com, Inc." },
      { asn: "AS14618", org: "Amazon.com, Inc. (us-east-1)" },
    ],
    nameservers: ["ns-<n>.awsdns-<nn>.com / .net / .org / .co.uk (Route 53)"],
    headers: ["x-amz-cf-id and x-amz-cf-pop (CloudFront)", "via: ... (CloudFront)", "server: AmazonS3", "server: awselb/2.0 (load balancer)"],
    addresses: ["ec2-<ip>.compute-1.amazonaws.com (EC2 reverse DNS)", "*.cloudfront.net", "*.elasticbeanstalk.com"],
    about:
      "AWS is Amazon's cloud platform. Websites run on it in many shapes: a single EC2 virtual server, containers behind an Elastic Load Balancer, static files in S3, or any of these behind the CloudFront CDN. Many hosting companies and SaaS platforms also rent AWS capacity and resell it under their own brand.",
    meaning:
      "An AWS result tells you the server's IP address belongs to Amazon. It does not tell you who manages the site. A managed host, a website builder or a SaaS product may be running on AWS on the owner's behalf. Route 53 nameservers mean the DNS is managed in AWS, which is a strong hint the team works in AWS directly.",
    confirm:
      "Check the headers: CloudFront adds `x-amz-cf-pop`, whose airport-style code shows which edge location answered. `server: AmazonS3` means static files served straight from a bucket. A reverse IP lookup on an EC2 address often returns an `ec2-...amazonaws.com` hostname, which confirms a raw AWS server.",
    official: { label: "AWS published IP ranges", href: "https://docs.aws.amazon.com/vpc/latest/userguide/aws-ip-ranges.html" },
    faqs: [
      { q: "Does an AWS result mean the site owner has an AWS account?", a: "Not necessarily. Many hosting companies, website builders and app platforms run on AWS. The headers and nameservers help separate a team running its own AWS setup from a customer of a platform that happens to use AWS." },
      { q: "What is the difference between AS16509 and AS14618?", a: "Both belong to Amazon. AS14618 is historically associated with the us-east-1 (Northern Virginia) region, while AS16509 covers most other AWS address space. For identifying the host, both simply mean AWS." },
    ],
  },
  {
    slug: "google-cloud",
    name: "Google Cloud",
    kind: "Cloud platform",
    matches: ["Google Cloud"],
    asns: [
      { asn: "AS396982", org: "Google LLC (Google Cloud)" },
      { asn: "AS15169", org: "Google LLC" },
    ],
    nameservers: ["ns-cloud-<x><n>.googledomains.com (Cloud DNS)"],
    headers: ["server: Google Frontend (App Engine, Cloud Run)", "via: 1.1 google (Cloud Load Balancing)"],
    addresses: ["*.run.app (Cloud Run)", "*.appspot.com (App Engine)", "*.web.app / *.firebaseapp.com (Firebase Hosting)"],
    about:
      "Google Cloud Platform offers virtual machines (Compute Engine), serverless containers (Cloud Run), App Engine, Firebase Hosting and a global load balancer. It also hosts infrastructure for well-known managed hosts: SiteGround and Kinsta both run their servers on Google Cloud.",
    meaning:
      "A Google Cloud result means the IP belongs to Google. If you're looking at a WordPress site, check for a managed host running on Google Cloud before assuming the owner set it up themselves. `server: Google Frontend` points to a Google-managed runtime rather than a self-managed VM.",
    confirm:
      "Combine the result with the nameservers and CMS detection. SiteGround nameservers or a `x-kinsta-cache` header mean a managed WordPress host on top of Google Cloud. A `.run.app` or `.web.app` CNAME means the owner deploys to Google directly.",
    official: { label: "Google Cloud IP ranges", href: "https://www.gstatic.com/ipranges/cloud.json" },
    faqs: [
      { q: "Is a site on Google Cloud hosted by Google?", a: "The servers are Google's, but the site may be managed by another company. SiteGround and Kinsta, for example, host customer sites on Google Cloud infrastructure." },
      { q: "What does 'server: Google Frontend' mean?", a: "The response came through Google's front-end servers that sit in front of App Engine, Cloud Run and several other Google-managed services, rather than from a web server the owner configured on a VM." },
    ],
  },
  {
    slug: "microsoft-azure",
    name: "Microsoft Azure",
    kind: "Cloud platform",
    matches: ["Microsoft Azure"],
    asns: [{ asn: "AS8075", org: "Microsoft Corporation" }],
    nameservers: ["ns1-<nn>.azure-dns.com / .net / .org / .info"],
    headers: ["x-azure-ref (Azure Front Door)", "x-ms-request-id"],
    addresses: ["*.azurewebsites.net (App Service)", "*.azurefd.net (Front Door)", "*.azurestaticapps.net", "*.cloudapp.azure.com"],
    about:
      "Azure is Microsoft's cloud. Websites typically run on Azure App Service, Static Web Apps or virtual machines, often fronted by Azure Front Door. Microsoft's own properties, LinkedIn included, also sit in Microsoft address space.",
    meaning:
      "An Azure result means the IP is in Microsoft's network, AS8075. Enterprise and .NET-heavy sites are the most common fit. Because AS8075 also covers Microsoft's own services, read the hostnames and headers to tell a customer's Azure deployment from a Microsoft property.",
    confirm:
      "A CNAME to `azurewebsites.net` or `azurefd.net` is the clearest proof of a customer deployment. Azure DNS nameservers are spread across four TLDs (.com, .net, .org and .info), which makes them easy to spot in a DNS lookup.",
    official: { label: "Azure IP ranges and service tags", href: "https://learn.microsoft.com/en-us/azure/virtual-network/service-tags-overview" },
    faqs: [
      { q: "How do I know a site uses Azure App Service?", a: "Look for a CNAME ending in azurewebsites.net in the DNS lookup, or an ARRAffinity cookie, which App Service's load balancer commonly sets." },
      { q: "Why does an Azure site show 'Microsoft Corporation' as the owner?", a: "IP ownership data names the network owner, and Azure addresses are announced by Microsoft's AS8075. The site owner is a separate customer." },
    ],
  },
  {
    slug: "digitalocean",
    name: "DigitalOcean",
    kind: "VPS / cloud servers",
    matches: ["DigitalOcean"],
    asns: [{ asn: "AS14061", org: "DigitalOcean, LLC" }],
    nameservers: ["ns1.digitalocean.com, ns2.digitalocean.com, ns3.digitalocean.com"],
    headers: ["No provider-specific header on Droplets: the web server is whatever the owner installed"],
    addresses: ["*.ondigitalocean.app (App Platform)"],
    about:
      "DigitalOcean rents virtual servers called Droplets, plus managed databases, Kubernetes and App Platform. It is popular with developers and small teams who want a Linux server without the complexity of AWS.",
    meaning:
      "A DigitalOcean result usually means the owner (or their developer or agency) runs their own server. Unlike shared hosting, there is no hosting company managing the software, so the site's stack is whatever was installed: often Nginx or Apache, and sometimes a control panel such as RunCloud, Cloudways or Ploi.",
    confirm:
      "The HTTP header checker shows the web server software the owner chose. Cloudways customers on DigitalOcean often keep Cloudways-related hostnames in their DNS. DigitalOcean nameservers mean the DNS is also managed in the DigitalOcean control panel.",
    official: { label: "DigitalOcean documentation", href: "https://docs.digitalocean.com/" },
    faqs: [
      { q: "Is a site on DigitalOcean on shared hosting?", a: "No. DigitalOcean sells virtual private servers, so the site has its own server resources, managed either by the owner or a tool or agency they use." },
      { q: "What is Cloudways' relationship to DigitalOcean?", a: "Cloudways is a managed hosting layer that can deploy servers on DigitalOcean and other clouds. A lookup sees the DigitalOcean IP, not the Cloudways brand." },
    ],
  },
  {
    slug: "hetzner",
    name: "Hetzner",
    kind: "VPS / cloud servers",
    matches: ["Hetzner"],
    asns: [{ asn: "AS24940", org: "Hetzner Online GmbH" }],
    nameservers: ["hydrogen.ns.hetzner.com, oxygen.ns.hetzner.com, helium.ns.hetzner.de"],
    headers: ["No provider-specific header: the stack is chosen by the owner"],
    addresses: ["static.<ip>.clients.your-server.de (reverse DNS)"],
    about:
      "Hetzner is a German provider of dedicated servers and cloud servers, with data centres in Germany and Finland and, for Hetzner Cloud, in the US and Singapore. It is known for low prices and is widely used by European businesses, developers and SaaS products.",
    meaning:
      "A Hetzner result means the site runs on a server the owner or their developer controls, often in the EU. That matters for GDPR conversations and for latency: a German server is fast for European visitors and slower for Asia or the Americas without a CDN in front.",
    confirm:
      "Reverse IP lookups on Hetzner addresses frequently return a `clients.your-server.de` hostname, which is Hetzner's default reverse DNS. The IP checker's location field will usually show Germany or Finland.",
    official: { label: "Hetzner Docs", href: "https://docs.hetzner.com/" },
    faqs: [
      { q: "What is your-server.de?", a: "It is the domain Hetzner uses for default reverse DNS on customer IP addresses, so a hostname like static.x.x.x.x.clients.your-server.de identifies a Hetzner server." },
      { q: "Is Hetzner shared hosting?", a: "Hetzner sells shared web hosting too, but most sites you'll find on Hetzner IPs run on dedicated or cloud servers." },
    ],
  },
  {
    slug: "ovhcloud",
    name: "OVHcloud",
    kind: "VPS / cloud servers",
    matches: ["OVH"],
    asns: [{ asn: "AS16276", org: "OVH SAS" }],
    nameservers: ["dns<nn>.ovh.net and ns<nn>.ovh.net"],
    headers: ["No provider-specific header on servers; shared hosting commonly runs Apache"],
    addresses: ["vps-<id>.vps.ovh.net (VPS reverse DNS)", "*.ovh.net"],
    about:
      "OVHcloud is a French hosting company and one of Europe's largest, selling shared hosting, VPS, dedicated servers and public cloud from data centres in Europe, North America and Asia-Pacific.",
    meaning:
      "OVH address space covers everything from cheap shared plans to large dedicated clusters, so the result alone doesn't say which product is in use. The nameservers help: OVH DNS on the domain plus an OVH IP usually means the domain was bought and hosted at OVH together.",
    confirm:
      "Use reverse IP lookup. Hundreds of unrelated domains on one OVH IP point to shared hosting. A single domain, or a `vps.ovh.net` hostname, points to a VPS or dedicated server.",
    official: { label: "OVHcloud help centre", href: "https://help.ovhcloud.com/" },
    faqs: [
      { q: "Where are OVHcloud servers located?", a: "Mostly in France, with further data centres in Germany, Poland, the UK, Canada, the US, Singapore and Australia. The IP checker shows the location of the specific address." },
      { q: "Why do so many sites share one OVH IP?", a: "That is how shared hosting works: many customer sites are served from the same server and IP address." },
    ],
  },
  {
    slug: "linode",
    name: "Linode (Akamai Cloud)",
    kind: "VPS / cloud servers",
    matches: ["Linode / Akamai"],
    asns: [{ asn: "AS63949", org: "Akamai Connected Cloud (Linode)" }],
    nameservers: ["ns1.linode.com through ns5.linode.com"],
    headers: ["No provider-specific header: the stack is chosen by the owner"],
    addresses: ["li<nnn>-<nn>.members.linode.com (older reverse DNS)", "*.ip.linodeusercontent.com"],
    about:
      "Linode is a long-running VPS provider that Akamai acquired in 2022 and now sells as Akamai Cloud. Its virtual servers are aimed at developers who want a simple Linux box.",
    meaning:
      "A Linode result, from AS63949, means a self-managed or agency-managed server, much like DigitalOcean or Vultr. Don't confuse it with Akamai's CDN, which uses different networks and headers. See the Akamai page.",
    confirm:
      "Reverse DNS on Linode IPs typically ends in `members.linode.com` or `linodeusercontent.com`. Linode nameservers mean the DNS is managed in the Linode Cloud Manager.",
    official: { label: "Linode documentation", href: "https://www.linode.com/docs/" },
    faqs: [
      { q: "Is Linode the same as Akamai?", a: "Linode is owned by Akamai, but the Linode VPS network (AS63949) is separate from Akamai's CDN edge network. A site can use one without the other." },
      { q: "What kind of sites run on Linode?", a: "Mostly developer-managed sites and apps: WordPress on a self-managed server, custom web apps, APIs and game servers." },
    ],
  },
  {
    slug: "vultr",
    name: "Vultr",
    kind: "VPS / cloud servers",
    matches: ["Vultr"],
    asns: [{ asn: "AS20473", org: "The Constant Company, LLC (Vultr)" }],
    nameservers: ["ns1.vultr.com, ns2.vultr.com"],
    headers: ["No provider-specific header: the stack is chosen by the owner"],
    addresses: ["*.vultrusercontent.com (reverse DNS)"],
    about:
      "Vultr is a cloud server provider with a large number of locations worldwide, including several in Asia, India, Latin America and Africa where some bigger clouds have fewer regions.",
    meaning:
      "Like other VPS providers, Vultr hosts servers that the owner or a management panel controls. AS20473 is registered to The Constant Company, Vultr's parent, so some IP databases show that name instead of 'Vultr'.",
    confirm:
      "If the IP checker shows 'The Constant Company' or 'Choopa', that is Vultr. Managed layers such as Cloudways and RunCloud can also deploy to Vultr, so check the headers and DNS for their traces.",
    official: { label: "Vultr docs", href: "https://docs.vultr.com/" },
    faqs: [
      { q: "Why does the IP owner say 'The Constant Company' instead of Vultr?", a: "The Constant Company is the legal entity behind Vultr and holds the ASN, so IP registries list it by that name." },
      { q: "Is Vultr good for sites with Indian or Asian visitors?", a: "Vultr has locations in India, Singapore, Tokyo, Seoul and elsewhere in Asia, so a nearby region can keep latency low. Our IP checker shows which location a site actually uses." },
    ],
  },
  {
    slug: "fastly",
    name: "Fastly",
    kind: "CDN / reverse proxy",
    matches: ["Fastly"],
    asns: [{ asn: "AS54113", org: "Fastly, Inc." }],
    nameservers: ["Fastly is not a DNS host: nameservers belong to the site's DNS provider"],
    headers: ["x-served-by: cache-<pop>", "x-cache: HIT / MISS", "x-timer", "via: 1.1 varnish", "x-fastly-request-id"],
    addresses: ["*.global.ssl.fastly.net, *.map.fastly.net (CNAME targets)"],
    about:
      "Fastly is an edge cloud and CDN built on Varnish. It is used by large publishers, ecommerce platforms and developer services. GitHub Pages, for example, is served through Fastly.",
    meaning:
      "As with Cloudflare, a Fastly result means you've found the CDN, not the origin. The site's application runs somewhere else (often AWS or Google Cloud) and Fastly caches and serves its pages.",
    confirm:
      "`x-served-by: cache-<code>` names the Fastly point of presence that answered, and `x-cache` shows whether it came from cache. Check the CNAME chain in the DNS lookup for a `fastly.net` target.",
    official: { label: "Fastly public IP list", href: "https://api.fastly.com/public-ip-list" },
    faqs: [
      { q: "Is Fastly a web host?", a: "Not in the traditional sense. Fastly caches and delivers content and can run edge code, but most sites using it keep their application on another provider." },
      { q: "Why does a GitHub Pages site show Fastly?", a: "GitHub Pages is delivered through Fastly's network, so the IP belongs to Fastly while GitHub hosts the files." },
    ],
  },
  {
    slug: "akamai",
    name: "Akamai",
    kind: "CDN / reverse proxy",
    matches: ["Linode / Akamai"],
    asns: [
      { asn: "AS20940", org: "Akamai International B.V." },
      { asn: "AS16625", org: "Akamai Technologies, Inc." },
    ],
    nameservers: ["Akamai Edge DNS uses akam.net nameservers (e.g. a1-<n>.akam.net)"],
    headers: ["server: AkamaiGHost", "x-akamai-transformed", "akamai-grn"],
    addresses: ["*.edgekey.net, *.edgesuite.net, *.akamaiedge.net (CNAME chain)"],
    about:
      "Akamai is the oldest of the large CDNs and is used heavily by banks, governments, airlines, streaming services and big retailers. It caches content and adds security services in front of the customer's own servers.",
    meaning:
      "An Akamai result means an enterprise CDN sits in front of the site. The origin is almost always hidden and is often a private data centre or a major cloud.",
    confirm:
      "Follow the CNAME chain in the DNS lookup: `www` → `*.edgekey.net` → `*.akamaiedge.net` is the classic Akamai pattern. `server: AkamaiGHost` in the headers confirms it.",
    official: { label: "Akamai TechDocs", href: "https://techdocs.akamai.com/" },
    faqs: [
      { q: "What does AkamaiGHost mean?", a: "It's the server name Akamai's edge servers (the 'Global Host' software) report in the server header. It identifies the CDN, not the origin server." },
      { q: "Can I find the origin behind Akamai?", a: "Rarely. Akamai customers are usually large organisations that lock their origins down. Mail and SPF records may still show which email provider they use." },
    ],
  },
  {
    slug: "vercel",
    name: "Vercel",
    kind: "Frontend / static hosting",
    matches: ["Vercel"],
    asns: [],
    nameservers: ["ns1.vercel-dns.com, ns2.vercel-dns.com"],
    headers: ["server: Vercel", "x-vercel-id", "x-vercel-cache"],
    addresses: ["76.76.21.21 (apex A record)", "cname.vercel-dns.com", "*.vercel.app"],
    about:
      "Vercel is a frontend cloud platform from the creators of Next.js. Developers push code from Git and Vercel builds it and serves it from its edge network, with serverless functions for dynamic parts.",
    meaning:
      "A Vercel result means the site is a modern JavaScript app or static site deployed from a Git repository: very often Next.js, though Vercel hosts many frameworks. The DNS often still sits at the registrar, with an A record or CNAME pointing to Vercel.",
    confirm:
      "`server: Vercel` and an `x-vercel-id` header are definitive. The `x-vercel-id` value starts with the edge region code that handled the request. The DNS lookup will show `76.76.21.21` or a CNAME to `cname.vercel-dns.com`.",
    official: { label: "Vercel domain docs", href: "https://vercel.com/docs/projects/domains" },
    faqs: [
      { q: "Does a Vercel site always use Next.js?", a: "No. Next.js is the most common framework on Vercel, but it also hosts Astro, SvelteKit, Nuxt, Vite apps and plain static sites. Use the CMS detector or check for __NEXT_DATA__ in the page source." },
      { q: "What does x-vercel-cache: HIT mean?", a: "The page was served from Vercel's edge cache without running the app's server code for that request." },
    ],
  },
  {
    slug: "netlify",
    name: "Netlify",
    kind: "Frontend / static hosting",
    matches: ["Netlify"],
    asns: [],
    nameservers: ["dns1.p0<n>.nsone.net ... dns4.p0<n>.nsone.net (Netlify DNS, operated on NS1)"],
    headers: ["server: Netlify", "x-nf-request-id"],
    addresses: ["75.2.60.5 (apex load balancer)", "*.netlify.app"],
    about:
      "Netlify hosts static sites and Jamstack apps deployed from Git, with serverless and edge functions, forms and a global CDN. It is popular for marketing sites, documentation and blogs built with static site generators.",
    meaning:
      "Netlify is the real host for the site's front end. Netlify's edge network may sit on several cloud providers, so an IP checker can report a cloud network owner such as AWS even though the platform is Netlify.",
    confirm:
      "Trust the headers over the IP owner here: `server: Netlify` and `x-nf-request-id` identify Netlify even when the IP's network owner is a cloud provider. DNS records pointing at `75.2.60.5` or an `*.netlify.app` CNAME confirm it.",
    official: { label: "Netlify DNS docs", href: "https://docs.netlify.com/domains-https/netlify-dns/" },
    faqs: [
      { q: "Why does my Netlify site show AWS as the host?", a: "Some of the IP addresses Netlify serves from are in cloud provider ranges, and an IP-based lookup reports the network owner. The server header still says Netlify." },
      { q: "What sites are usually on Netlify?", a: "Static and Jamstack sites built with tools like Hugo, Gatsby, Astro, Eleventy or Next.js, along with documentation and marketing sites." },
    ],
  },
  {
    slug: "github-pages",
    name: "GitHub Pages",
    kind: "Frontend / static hosting",
    matches: [],
    asns: [{ asn: "AS54113", org: "Fastly, Inc. (delivery network)" }],
    nameservers: ["GitHub Pages is not a DNS host: nameservers belong to the site's registrar or DNS provider"],
    headers: ["server: GitHub.com", "x-github-request-id", "x-served-by (Fastly)"],
    addresses: ["185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153", "*.github.io"],
    about:
      "GitHub Pages serves static websites straight from a GitHub repository, for free. It's widely used for project documentation, personal sites, portfolios and blogs built with Jekyll or other static generators.",
    meaning:
      "The IP checker will report Fastly as the network owner, because GitHub Pages is delivered through Fastly. The real host is GitHub. The site is static, so there's no server-side code and no database.",
    confirm:
      "A DNS lookup showing the four `185.199.10x.153` addresses, or a CNAME to `<user>.github.io`, is definitive. The response also carries `server: GitHub.com`.",
    official: { label: "GitHub Pages custom domain docs", href: "https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site" },
    faqs: [
      { q: "Why does a GitHub Pages site show Fastly as the owner?", a: "GitHub uses Fastly to deliver Pages sites, so the IP addresses are announced by Fastly's network." },
      { q: "Can a GitHub Pages site run WordPress?", a: "No. Pages only serves static files. Blogs on Pages are typically built with Jekyll, Hugo or similar generators." },
    ],
  },
  {
    slug: "hostinger",
    name: "Hostinger",
    kind: "Shared / managed hosting",
    matches: ["Hostinger"],
    asns: [{ asn: "AS47583", org: "Hostinger International Limited" }],
    nameservers: ["ns1.dns-parking.com, ns2.dns-parking.com"],
    headers: ["platform: hostinger", "panel: hpanel", "x-hcdn-cache-status (Hostinger CDN)", "server: LiteSpeed (common)"],
    addresses: ["Responses served through Hostinger's in-house CDN carry x-hcdn-* headers"],
    about:
      "Hostinger is a budget-friendly hosting company that sells shared, cloud and VPS hosting, a website builder and domains. It runs its own control panel, hPanel, and LiteSpeed web servers on most hosting plans.",
    meaning:
      "A Hostinger result usually points to a shared or cloud hosting plan managed through hPanel, very often running WordPress. The `dns-parking.com` nameservers are Hostinger's defaults, so a domain using them typically had its DNS set up at Hostinger.",
    confirm:
      "The headers are the giveaway: Hostinger commonly adds `platform: hostinger` and `panel: hpanel`, and these often survive even when the site sits behind Cloudflare. That makes them one of the more reliable ways to spot Hostinger behind a proxy.",
    official: { label: "Hostinger Help Center", href: "https://support.hostinger.com/" },
    faqs: [
      { q: "What are dns-parking.com nameservers?", a: "They are Hostinger's default nameservers (ns1.dns-parking.com and ns2.dns-parking.com). Seeing them means the domain's DNS is managed in Hostinger's hPanel." },
      { q: "How can I tell a site uses Hostinger if it's behind Cloudflare?", a: "Check the HTTP headers. A 'platform: hostinger' or 'panel: hpanel' header points to Hostinger as the origin host." },
    ],
  },
  {
    slug: "godaddy",
    name: "GoDaddy",
    kind: "Shared / managed hosting",
    matches: ["GoDaddy"],
    asns: [
      { asn: "AS26496", org: "GoDaddy.com, LLC" },
      { asn: "AS398101", org: "GoDaddy.com, LLC" },
    ],
    nameservers: ["ns<nn>.domaincontrol.com"],
    headers: ["Varies by product (cPanel hosting, Managed WordPress, Website Builder)"],
    addresses: ["*.secureserver.net (reverse DNS and mail hosts)"],
    about:
      "GoDaddy is the world's largest domain registrar and also sells shared cPanel hosting, managed WordPress, a website builder and Microsoft 365 email. Because so many domains are registered there, its nameservers are everywhere.",
    meaning:
      "Be careful: `domaincontrol.com` nameservers only mean the DNS is managed at GoDaddy, which is the default for any domain bought there. The website itself may be hosted anywhere. Only a GoDaddy IP address (AS26496 or AS398101) means GoDaddy hosts the site.",
    confirm:
      "Compare the nameservers with the A record's owner in the IP checker. GoDaddy nameservers with an AWS or Cloudflare IP means 'registered at GoDaddy, hosted elsewhere'. `secureserver.net` hostnames in reverse DNS or MX records point to GoDaddy hosting or email.",
    official: { label: "GoDaddy Help", href: "https://www.godaddy.com/help" },
    faqs: [
      { q: "My site shows domaincontrol.com nameservers. Is GoDaddy my host?", a: "Not necessarily. Those are GoDaddy's DNS servers, used by default for domains registered there. Check the A record's IP owner to see where the site is actually hosted." },
      { q: "What is secureserver.net?", a: "A domain GoDaddy uses for its hosting servers and email infrastructure. Seeing it in reverse DNS or MX records points to GoDaddy services." },
    ],
  },
  {
    slug: "bluehost",
    name: "Bluehost & HostGator (Newfold Digital)",
    kind: "Shared / managed hosting",
    matches: ["Bluehost", "HostGator"],
    asns: [{ asn: "AS46606", org: "Unified Layer (Newfold Digital)" }],
    nameservers: ["ns1.bluehost.com / ns2.bluehost.com", "ns<n>.hostgator.com"],
    headers: ["server: Apache or nginx (cPanel-based shared hosting)"],
    addresses: ["*.unifiedlayer.com (reverse DNS)", "box<nnnn>.bluehost.com"],
    about:
      "Bluehost and HostGator are two of the best-known US shared hosting brands. Both belong to Newfold Digital, and much of their shared hosting runs on the same Unified Layer network, AS46606.",
    meaning:
      "An IP owner of 'Unified Layer' is the classic signature of Newfold shared hosting: Bluehost, HostGator or a sister brand. The nameservers tell you which brand the account was set up with.",
    confirm:
      "Reverse DNS often returns `*.unifiedlayer.com` or `box<number>.bluehost.com`. A reverse IP lookup typically shows many unrelated domains on the same address, which is typical of shared hosting.",
    official: { label: "Bluehost knowledge base", href: "https://www.bluehost.com/help" },
    faqs: [
      { q: "What is Unified Layer?", a: "Unified Layer is the network operated by Newfold Digital (formerly Endurance International Group) for its hosting brands, including Bluehost and HostGator." },
      { q: "Is a Unified Layer site on shared hosting?", a: "Usually, yes. Most sites on these IPs use shared cPanel plans, although the network also carries VPS and dedicated products." },
    ],
  },
  {
    slug: "siteground",
    name: "SiteGround",
    kind: "Managed WordPress",
    matches: ["SiteGround"],
    asns: [{ asn: "AS396982", org: "Google LLC (SiteGround runs on Google Cloud)" }],
    nameservers: ["ns1.siteground.net, ns2.siteground.net"],
    headers: ["Varies: SiteGround uses its own NGINX-based caching layer"],
    addresses: ["Google Cloud IP addresses"],
    about:
      "SiteGround is a managed hosting company popular for WordPress. In 2020 it moved its infrastructure to Google Cloud, so its customer sites now live on Google's network.",
    meaning:
      "Because SiteGround runs on Google Cloud, an IP-only lookup reports Google as the network owner. The SiteGround nameservers are the more useful clue, though many SiteGround customers keep their DNS elsewhere or route through Cloudflare.",
    confirm:
      "Look for `siteground.net` nameservers in the DNS lookup and a WordPress result from the CMS detector. Together with a Google Cloud IP, that combination strongly suggests SiteGround.",
    official: { label: "SiteGround knowledge base", href: "https://world.siteground.com/kb/" },
    faqs: [
      { q: "Why does a SiteGround site show Google as the host?", a: "SiteGround hosts customer sites on Google Cloud infrastructure, so the IP address belongs to Google's network." },
      { q: "Is every site with Google Cloud IPs on SiteGround?", a: "No. Many companies and hosts use Google Cloud, Kinsta among them. Use the nameservers and headers to tell them apart." },
    ],
  },
  {
    slug: "kinsta",
    name: "Kinsta",
    kind: "Managed WordPress",
    matches: ["Kinsta"],
    asns: [{ asn: "AS13335", org: "Cloudflare (edge in front of Kinsta)" }],
    nameservers: ["Kinsta DNS uses Amazon Route 53-based nameservers; many customers keep their own DNS"],
    headers: ["x-kinsta-cache: HIT / MISS / BYPASS", "server: cloudflare"],
    addresses: ["Google Cloud origin servers behind Cloudflare"],
    about:
      "Kinsta is a premium managed WordPress host. Sites run on Google Cloud's premium-tier network, and Kinsta routes all traffic through its Cloudflare integration for CDN and security.",
    meaning:
      "Most hosting checkers will report Cloudflare for a Kinsta site, because Cloudflare's proxy answers first. Kinsta's own cache header is what reveals the real host.",
    confirm:
      "Run the HTTP header checker. An `x-kinsta-cache` header is a Kinsta fingerprint, even with `server: cloudflare` on the same response.",
    official: { label: "Kinsta documentation", href: "https://kinsta.com/docs/" },
    faqs: [
      { q: "Why does my Kinsta site show as hosted by Cloudflare?", a: "Kinsta sends all site traffic through Cloudflare, so a public lookup sees Cloudflare's IPs. The origin servers are on Google Cloud, managed by Kinsta." },
      { q: "How do I prove a site is on Kinsta?", a: "Look for the x-kinsta-cache response header. It is added by Kinsta's caching layer." },
    ],
  },
  {
    slug: "wp-engine",
    name: "WP Engine",
    kind: "Managed WordPress",
    matches: ["WP Engine"],
    asns: [],
    nameservers: ["WP Engine doesn't host DNS for most customers: nameservers are the registrar's or Cloudflare's"],
    headers: ["x-powered-by: WP Engine", "wpe-backend"],
    addresses: ["*.wpengine.com and *.wpenginepowered.com (CNAME targets)"],
    about:
      "WP Engine is a managed WordPress host for businesses and agencies. It runs on Google Cloud and AWS and offers its own edge network (Advanced Network / Global Edge Security).",
    meaning:
      "The IP owner will often be Google, AWS or Cloudflare rather than WP Engine itself, so the DNS records and headers are the reliable signals.",
    confirm:
      "A CNAME pointing to `wpenginepowered.com` or `wpengine.com` in the DNS lookup is definitive, as is `x-powered-by: WP Engine` in the headers.",
    official: { label: "WP Engine support", href: "https://wpengine.com/support/" },
    faqs: [
      { q: "What is wpenginepowered.com?", a: "It is the domain WP Engine uses for the CNAME targets customers point their domains at. Seeing it in DNS means the site is hosted on WP Engine." },
      { q: "Why does a WP Engine site show a Google or AWS IP?", a: "WP Engine runs its platform on Google Cloud and AWS, so the network owner of the IP is one of those clouds." },
    ],
  },
  {
    slug: "shopify",
    name: "Shopify",
    kind: "Website builder / ecommerce",
    matches: ["Shopify"],
    asns: [{ asn: "AS13335", org: "Cloudflare (edge in front of Shopify)" }],
    nameservers: ["Usually the registrar's or Shopify's own DNS"],
    headers: ["powered-by: Shopify", "x-shopid", "x-shopify-stage", "server: cloudflare"],
    addresses: ["23.227.38.65 (apex A record)", "shops.myshopify.com (www CNAME)", "<store>.myshopify.com"],
    about:
      "Shopify is a hosted ecommerce platform. Merchants don't rent a server: Shopify runs the store, checkout and hosting as one service, and serves storefronts through Cloudflare.",
    meaning:
      "If a site is on Shopify, Shopify is the host and you can't move it to another web host without leaving the platform. A public lookup often reports Cloudflare because of the edge layer in front.",
    confirm:
      "Shopify's documented setup is an A record of `23.227.38.65` and a `www` CNAME to `shops.myshopify.com`. The headers usually include `powered-by: Shopify` and an `x-shopid` store ID.",
    official: { label: "Shopify domain setup docs", href: "https://help.shopify.com/en/manual/domains" },
    faqs: [
      { q: "Can I find out which Shopify theme a store uses?", a: "Often, yes: the theme name is usually visible in the page source in a Shopify.theme object. Our CMS detector confirms whether a site runs on Shopify." },
      { q: "Why does a Shopify store show Cloudflare as the host?", a: "Shopify delivers storefronts through Cloudflare, so the visible IP belongs to Cloudflare. The store itself is hosted by Shopify." },
    ],
  },
  {
    slug: "wix",
    name: "Wix",
    kind: "Website builder / ecommerce",
    matches: ["Wix"],
    asns: [{ asn: "AS58182", org: "Wix.com Ltd." }],
    nameservers: ["ns<n>.wixdns.net"],
    headers: ["x-wix-request-id", "server: Pepyaka"],
    addresses: ["*.wixsite.com (free subdomains)", "Wix IP addresses (185.230.63.x)"],
    about:
      "Wix is a drag-and-drop website builder that includes hosting. Pages are rendered and served by Wix's own platform, and sites can't be exported to a normal web host.",
    meaning:
      "A Wix result means the owner built the site in the Wix editor. There's no separate hosting account to log into: hosting, DNS (if `wixdns.net` nameservers are used) and the site itself are all managed in the Wix dashboard.",
    confirm:
      "`server: Pepyaka` is the name of Wix's web server and an unusual, distinctive fingerprint. `x-wix-request-id` and `wixdns.net` nameservers confirm it.",
    official: { label: "Wix Help Center", href: "https://support.wix.com/" },
    faqs: [
      { q: "What is Pepyaka?", a: "Pepyaka is the server name Wix's platform returns in the HTTP server header. Seeing it means the page was served by Wix." },
      { q: "Can I move a Wix site to another host?", a: "Not directly. Wix sites can't be exported as files, so moving means rebuilding the site on the new platform." },
    ],
  },
  {
    slug: "squarespace",
    name: "Squarespace",
    kind: "Website builder / ecommerce",
    matches: ["Squarespace"],
    asns: [{ asn: "AS53831", org: "Squarespace, Inc." }],
    nameservers: ["Squarespace-registered domains use Squarespace's DNS; others keep the registrar's"],
    headers: ["server: Squarespace"],
    addresses: ["198.185.159.144, 198.185.159.145, 198.49.23.144, 198.49.23.145 (apex A records)", "ext-cust.squarespace.com (www CNAME)"],
    about:
      "Squarespace is a website builder with built-in hosting, popular with creatives, restaurants and small businesses. Like Wix and Shopify, the platform and the hosting are one product.",
    meaning:
      "A Squarespace result means the site is built and hosted in Squarespace. If you need to make changes, you need access to the Squarespace account, not a hosting control panel.",
    confirm:
      "Squarespace's documented A records (the four `198.185.159.x` and `198.49.23.x` addresses above) and a `www` CNAME to `ext-cust.squarespace.com` are definitive. The server header reads `Squarespace`.",
    official: { label: "Squarespace DNS help", href: "https://support.squarespace.com/hc/en-us/articles/360002101888" },
    faqs: [
      { q: "How do I know a site is built on Squarespace?", a: "Its DNS points to Squarespace's documented A records or ext-cust.squarespace.com, and the server header says Squarespace. The CMS detector will also flag it." },
      { q: "Is the domain registrar also Squarespace?", a: "Not always. Many Squarespace sites use domains registered elsewhere and simply point DNS at Squarespace. A WHOIS lookup shows the registrar." },
    ],
  },
  {
    slug: "namecheap",
    name: "Namecheap",
    kind: "Shared / managed hosting",
    matches: ["Namecheap"],
    asns: [{ asn: "AS22612", org: "Namecheap, Inc." }],
    nameservers: ["dns1.registrar-servers.com, dns2.registrar-servers.com (default BasicDNS)", "dns1.namecheaphosting.com (hosting accounts)"],
    headers: ["server: LiteSpeed (common on shared hosting)"],
    addresses: ["Namecheap shared hosting IPs"],
    about:
      "Namecheap is a large domain registrar that also sells shared hosting, WordPress hosting (EasyWP) and VPS. Like GoDaddy, its default nameservers appear on many domains that are hosted elsewhere.",
    meaning:
      "`registrar-servers.com` nameservers mean the domain uses Namecheap's free DNS. That's a registrar setting, not proof of hosting. A Namecheap IP from AS22612, or `namecheaphosting.com` nameservers, means Namecheap hosts the site.",
    confirm:
      "Check the IP owner for the A record. 'Namecheap, Inc.' means Namecheap hosting. Any other owner means the domain is registered at Namecheap but hosted elsewhere.",
    official: { label: "Namecheap knowledge base", href: "https://www.namecheap.com/support/knowledgebase/" },
    faqs: [
      { q: "What is registrar-servers.com?", a: "It's the domain behind Namecheap's default DNS nameservers (BasicDNS). Many Namecheap-registered domains use it even when the website is hosted on another provider." },
      { q: "Does Namecheap own EasyWP?", a: "Yes. EasyWP is Namecheap's managed WordPress hosting product." },
    ],
  },
  {
    slug: "ionos",
    name: "IONOS",
    kind: "Shared / managed hosting",
    matches: ["Ionos"],
    asns: [{ asn: "AS8560", org: "IONOS SE" }],
    nameservers: ["ns<nnnn>.ui-dns.com / .de / .org / .biz"],
    headers: ["Varies by product"],
    addresses: ["IONOS (formerly 1&1) IP addresses"],
    about:
      "IONOS, formerly 1&1, is a large German hosting company and registrar serving small businesses in Europe and North America with hosting, a website builder, email and cloud servers.",
    meaning:
      "`ui-dns` nameservers are IONOS DNS, which is the default for domains bought there. An IONOS IP from AS8560 means IONOS also hosts the website. Older sites may still show the 1&1 name in some IP databases.",
    confirm:
      "Match the nameservers against the IP owner. Both pointing to IONOS means the domain and hosting are in the same IONOS account, which is useful to know if you're trying to regain access to a site.",
    official: { label: "IONOS help", href: "https://www.ionos.com/help/" },
    faqs: [
      { q: "What are ui-dns.com nameservers?", a: "They are IONOS's DNS servers. IONOS spreads them across several TLDs (.com, .de, .org, .biz)." },
      { q: "Is 1&1 the same company as IONOS?", a: "Yes. 1&1's hosting business was rebranded as IONOS in 2018." },
    ],
  },
];

/** Map a detected provider name (from identifyHostingProvider) to a /hosts page. */
export function providerPagePath(detected: string): string | null {
  const p = PROVIDERS.find((x) => x.matches.includes(detected));
  return p ? `/hosts/${p.slug}` : null;
}

function cell(list: string[]) {
  return list.length ? list.map((x) => x.replace(/\|/g, "/")).join("; ") : "-";
}

/** Wrap header names/values in code spans, keep any "(note)" as plain text. */
function fmtHeader(h: string): string {
  const i = h.indexOf(" (");
  const base = i === -1 ? h : h.slice(0, i);
  const note = i === -1 ? "" : h.slice(i);
  return /^[a-z0-9-]+(: .*)?$/i.test(base) ? `\`${base}\`${note}` : h;
}

function providerBody(p: Provider): string {
  const asnRows = p.asns.length
    ? p.asns.map((a) => `| ASN | \`${a.asn}\` (${a.org}) |`).join("\n")
    : "| ASN | Varies: served from shared cloud or CDN networks, so check headers and DNS instead |";
  return `## What ${p.name} is

${p.about}

## Fingerprints: how ${p.name} shows up in a lookup

| Signal | What to look for |
|---|---|
${asnRows}
| Nameservers | ${cell(p.nameservers)} |
| HTTP headers | ${cell(p.headers.map(fmtHeader))} |
| IPs and hostnames | ${cell(p.addresses)} |

> These are the patterns our [host checker](/) and [HTTP header checker](/tools/http-headers) look for. ASNs are explained in [what is an ASN?](/guides/what-is-an-asn-and-ip-owner), and the official reference for this provider is [${p.official.label}](${p.official.href}). Providers change their infrastructure over time, so treat one signal as a hint and two or more as confirmation.

## What a ${p.name} result means

${p.meaning} For background, read [${KIND_GUIDE[p.kind].label.toLowerCase()}](${KIND_GUIDE[p.kind].href}).

## How to confirm it

${p.confirm}

1. Run the domain through the [host checker](/) to get the IP, network owner (ASN) and location.
2. Use the [DNS lookup](/tools/dns-lookup) to see the nameservers, A records and any CNAME chain.
3. Open the [HTTP header checker](/tools/http-headers) and look for the headers listed above.
4. For WordPress, Shopify or Wix questions, the [CMS detector](/tools/cms-detector) tells you which platform is running.
`;
}

/** The guide that best explains each kind of result, linked from provider pages. */
const KIND_GUIDE: Record<ProviderKind, { label: string; href: string }> = {
  "CDN / reverse proxy": { label: "Find the real host behind a CDN", href: "/guides/website-behind-cloudflare-find-real-host" },
  "Cloud platform": { label: "Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" },
  "VPS / cloud servers": { label: "Shared vs VPS vs cloud hosting", href: "/guides/shared-vs-vps-vs-cloud-hosting" },
  "Shared / managed hosting": { label: "Where is my website hosted?", href: "/guides/find-who-hosts-your-own-website" },
  "Managed WordPress": { label: "What CMS is this site using?", href: "/guides/how-to-tell-what-cms-a-website-uses" },
  "Frontend / static hosting": { label: "DNS records explained", href: "/guides/dns-records-explained" },
  "Website builder / ecommerce": { label: "What CMS is this site using?", href: "/guides/how-to-tell-what-cms-a-website-uses" },
};

export const PROVIDER_ROUTES: RouteContent[] = PROVIDERS.map((p) => ({
  path: `/hosts/${p.slug}`,
  title: `${p.name}: How to Tell a Site Is Hosted There`.slice(0, 70),
  description: `How ${p.name} shows up in a hosting lookup: ASN, nameservers, HTTP headers and IP patterns, and what a ${p.name} result really means.`.slice(0, 160),
  h1: `How to tell if a website is on ${p.name}`,
  intro: `${p.name} (${p.kind.toLowerCase()}) leaves recognisable fingerprints in DNS, IP ownership and HTTP headers. This page lists them, explains what a ${p.name} result from a host checker actually tells you, and shows how to confirm it.`,
  keywords: [`${p.name.toLowerCase()} hosting`, `is this site on ${p.name.toLowerCase()}`, `${p.name.toLowerCase()} asn`],
  body: providerBody(p),
  sections: [],
  faqs: p.faqs,
  related: [
    ...PROVIDERS.filter((o) => o.kind === p.kind && o.slug !== p.slug)
      .slice(0, 3)
      .map((o) => ({ label: `${o.name} fingerprints`, href: `/hosts/${o.slug}` })),
    KIND_GUIDE[p.kind],
    { label: "How to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
    { label: "All hosting provider fingerprints", href: "/hosts" },
  ],
  outbound: [{ label: p.official.label, href: p.official.href, rel: "noopener noreferrer" }],
  category: "guide",
  section: "hosts",
  changefreq: "monthly",
  priority: "0.6",
  schemaType: "Article",
  datePublished: CONTENT_DATE,
  dateModified: CONTENT_DATE,
}));

const KIND_ORDER: ProviderKind[] = [
  "CDN / reverse proxy",
  "Cloud platform",
  "VPS / cloud servers",
  "Shared / managed hosting",
  "Managed WordPress",
  "Frontend / static hosting",
  "Website builder / ecommerce",
];

function hubBody(): string {
  const table = PROVIDERS.map(
    (p) =>
      `| [${p.name}](/hosts/${p.slug}) | ${p.kind} | ${p.asns.map((a) => a.asn).join(", ") || "-"} | ${/^[a-z0-9-]+(: .*)?$/i.test(p.headers[0].split(" (")[0]) ? fmtHeader(p.headers[0]) : "-"} |`,
  ).join("\n");

  const groups = KIND_ORDER.map((k) => {
    const items = PROVIDERS.filter((p) => p.kind === k);
    if (!items.length) return "";
    return `### ${k}\n\n${items.map((p) => `- [${p.name}](/hosts/${p.slug}): ${p.about.split(". ")[0]}.`).join("\n")}`;
  }).filter(Boolean).join("\n\n");

  return `## Quick reference

| Provider | Type | ASN | Telltale header |
|---|---|---|---|
${table}

> An ASN (autonomous system number) identifies the network that announces an IP address. It's the most reliable "who owns this server" signal, but a CDN's ASN hides the real host. See [what an ASN is](/guides/what-is-an-asn-and-ip-owner) for the details.

## How to read these fingerprints

A hosting lookup gives you up to four kinds of evidence, and they answer different questions:

- **IP owner (ASN)**: whose network the server sits on. Good for VPS and cloud providers; misleading for CDNs and for hosts that run on someone else's cloud (SiteGround and Kinsta on Google Cloud, for example).
- **Nameservers**: who manages the domain's DNS. Often just the registrar's default, so not proof of hosting.
- **HTTP headers**: what the server says about itself. Managed hosts and platforms often add their own header, which survives even behind a CDN.
- **IP addresses and CNAMEs**: platforms like Shopify, Squarespace, GitHub Pages and Vercel publish fixed addresses or CNAME targets, which makes them easy to confirm.

## Providers by type

${groups}
`;
}

export const HOSTS_HUB_ROUTE: RouteContent = {
  path: "/hosts",
  title: "Hosting Provider Fingerprints: ASNs, Nameservers, Headers",
  description: `Reference of how ${PROVIDERS.length} hosting providers, CDNs and website builders show up in DNS, IP ownership and HTTP headers, and what each result means.`,
  h1: "Hosting provider fingerprints",
  intro: `A quick reference for identifying who hosts a website. For each provider we list the network (ASN), nameservers, HTTP headers and IP or hostname patterns that give it away, plus the traps, like CDNs that hide the real host. Maintained by Mudit Agarwal and last reviewed on December 5, 2026.`,
  keywords: ["hosting provider asn list", "identify web host", "hosting fingerprints"],
  body: hubBody(),
  sections: [],
  faqs: [],
  related: [
    { label: "How to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
    { label: "Blog", href: "/guides" },
  ],
  outbound: [],
  category: "guide",
  section: "hosts",
  changefreq: "monthly",
  priority: "0.7",
  schemaType: "WebPage",
  datePublished: CONTENT_DATE,
  dateModified: CONTENT_DATE,
};
