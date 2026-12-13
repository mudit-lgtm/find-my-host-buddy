import { SearchBar } from "@/components/SearchBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FAQSection } from "@/components/FAQSection";
import { SeoHead } from "@/components/SeoHead";
import { HOME_ROUTE } from "@/lib/seo/keywordMap";
import { PROVIDERS as ALL_PROVIDERS } from "@/lib/content/providers";
import { GUIDE_ROUTES } from "@/lib/content/guides";
import { AUTHOR, formatDate } from "@/lib/content/author";

// Homepage: utility first. The host input sits above the fold on mobile; the
// one visual moment is the lookup trace, which shows what a check actually does
// using a real result (github.com, as resolved from India in Dec 2026).

const TRACE = [
  { step: "Domain", value: "github.com", note: "What you type" },
  { step: "IP address", value: "4.186.157.192", note: "From a live DNS lookup" },
  { step: "Network (ASN)", value: "AS8075 Microsoft", note: "Who announces that IP" },
  { step: "Hosting provider", value: "Microsoft Azure", note: "Matched from the network owner" },
];

const TOOL_GROUPS: { question: string; tools: { label: string; href: string; detail: string }[] }[] = [
  {
    question: "Who hosts it?",
    tools: [
      { label: "IP checker", href: "/tools/ip-checker", detail: "Network owner and location of any IP" },
      { label: "Reverse IP lookup", href: "/tools/reverse-ip-lookup", detail: "Other sites on the same server" },
      { label: "Domain compare", href: "/tools/domain-compare", detail: "Two sites side by side" },
    ],
  },
  {
    question: "How is it set up?",
    tools: [
      { label: "DNS lookup", href: "/tools/dns-lookup", detail: "A, CNAME, MX, NS and TXT records" },
      { label: "WHOIS lookup", href: "/tools/whois-lookup", detail: "Registrar, age and expiry" },
      { label: "CMS detector", href: "/tools/cms-detector", detail: "WordPress, Shopify, Wix and more" },
      { label: "HTTP header checker", href: "/tools/http-headers", detail: "Server, CDN and security headers" },
    ],
  },
  {
    question: "Is it working?",
    tools: [
      { label: "Website down checker", href: "/tools/website-down-checker", detail: "Status code and response time" },
      { label: "SSL checker", href: "/tools/ssl-checker", detail: "Issuer and days until expiry" },
      { label: "Port checker", href: "/tools/port-checker", detail: "Open, closed or filtered" },
    ],
  },
];

const PROVIDERS = [
  { label: "Cloudflare", href: "/hosts/cloudflare" },
  { label: "AWS", href: "/hosts/amazon-web-services" },
  { label: "Google Cloud", href: "/hosts/google-cloud" },
  { label: "Hostinger", href: "/hosts/hostinger" },
  { label: "GoDaddy", href: "/hosts/godaddy" },
  { label: "Shopify", href: "/hosts/shopify" },
  { label: "Vercel", href: "/hosts/vercel" },
  { label: "Wix", href: "/hosts/wix" },
];

const STEPS = [
  {
    title: "Resolve the domain",
    body: "We ask public DNS resolvers for the domain's A records, the IP addresses browsers connect to. CNAME records can already name a platform, such as shops.myshopify.com or a WP Engine hostname.",
  },
  {
    title: "Find who owns the IP",
    body: "Every IP address is announced by a network with an autonomous system number (ASN). Looking it up tells us whose network the server sits on: Hetzner, AWS, Hostinger and so on.",
  },
  {
    title: "Match it to a provider",
    body: "We match the network owner against known hosts, clouds, CDNs and website builders. The IP owner beats the nameservers, because nameservers often just belong to the registrar or DNS service.",
  },
  {
    title: "Add the context",
    body: "The full report adds server location, the site's response headers, DNS records, WHOIS dates and detected technologies, so you can tell a CDN from a real host and spot the platform behind it.",
  },
];

const RESULT_TYPES = [
  { kind: "A hosting company", examples: "Hostinger, GoDaddy, Bluehost, OVH", means: "The site's files are on that company's server, usually on a shared or VPS plan.", next: "That's your answer. Their control panel is where the site is managed." },
  { kind: "A cloud platform", examples: "AWS, Google Cloud, Azure, DigitalOcean", means: "The server is rented from a cloud, either by the owner or by a managed host running on it.", next: "Check headers and CNAMEs for a managed host such as Kinsta or WP Engine." },
  { kind: "A CDN or proxy", examples: "Cloudflare, Fastly, Akamai", means: "You're seeing the network in front of the site, not the server behind it.", next: "Look at MX records and response headers for the real host." },
  { kind: "A website builder", examples: "Shopify, Wix, Squarespace", means: "The platform is the host. There's no separate hosting account.", next: "Changes are made in that platform's dashboard." },
];

const USE_CASES = [
  { title: "You've lost track of your own hosting", body: "A developer set it up years ago and the renewal emails go nowhere. The host and nameservers tell you which account to recover." },
  { title: "You're researching a competitor", body: "See whether a fast competitor runs on a CDN, a cloud or managed WordPress before you choose your own setup." },
  { title: "You're buying a website or domain", body: "Confirm where the site really runs and how old the domain is before money changes hands." },
  { title: "You need to report abuse", body: "Phishing and copyright complaints go to the hosting company, not the registrar. The checker tells you which one to contact." },
  { title: "You're planning a migration", body: "Record the current host, DNS records and certificate before moving, so nothing is forgotten on switch-over day." },
  { title: "You're vetting a vendor", body: "A bank or payment page on a cheap shared server, or a brand-new domain, is worth a second look." },
];

// Every guide, not just the first few: the homepage is the site's strongest
// page, so every guide (including the beginner/affiliate ones that don't
// otherwise get much internal linking) should get a link from here.
const LATEST = GUIDE_ROUTES;

const Index = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <SeoHead route={HOME_ROUTE} />
      <Header />

      <main className="flex-1">
        {/* Hero: headline + input (left), lookup trace (right / below on mobile) */}
        <section className="border-b bg-card">
          <div className="container mx-auto grid max-w-6xl gap-8 px-4 py-6 sm:py-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 lg:py-16">
            <div>
              <h1 className="max-w-xl font-display text-[1.65rem] font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-[2.6rem]">
                {HOME_ROUTE.h1}
              </h1>
              <p id="speakable-intro" className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:text-base">
                {HOME_ROUTE.intro}
              </p>
              <div className="mt-5 sm:mt-7">
                <SearchBar showTrust={false} align="start" />
              </div>
            </div>

            <figure className="rounded-2xl border bg-background p-5 sm:p-6" aria-labelledby="trace-caption">
              <figcaption id="trace-caption" className="mb-4 flex items-baseline justify-between gap-3">
                <span className="font-display text-base font-semibold text-foreground">What one lookup finds</span>
                <span className="text-xs text-muted-foreground">Example: github.com</span>
              </figcaption>
              <ol className="relative space-y-0">
                {TRACE.map((t, i) => (
                  <li key={t.step} className="trace-step relative grid grid-cols-[1.25rem_1fr] gap-x-3 pb-4 last:pb-0" style={{ animationDelay: `${i * 220}ms` }}>
                    {/* connector line + node */}
                    <span aria-hidden="true" className="relative flex justify-center">
                      <span className={`mt-1.5 h-2.5 w-2.5 rounded-full ring-4 ${i === TRACE.length - 1 ? "bg-accent ring-accent/20" : "bg-primary ring-primary/15"}`} />
                      {i < TRACE.length - 1 && <span className="absolute top-5 bottom-[-0.25rem] w-px bg-border" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{t.step}</p>
                      <p className={`font-mono text-[0.95rem] text-foreground break-all ${i === TRACE.length - 1 ? "font-semibold" : ""}`}>{t.value}</p>
                      <p className="text-xs text-muted-foreground">{t.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
                Its DNS runs on Amazon Route 53, but the site is served from Azure. That's why we trust the IP owner over
                the nameservers. Sites behind a CDN show the CDN;{" "}
                <a href="/guides/website-behind-cloudflare-find-real-host" className="text-primary hover:underline">here's how to see past it</a>.
              </p>
            </figure>
          </div>
        </section>

        {/* Tools, grouped by the question they answer */}
        <section aria-labelledby="tools-heading" className="container mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="tools-heading" className="font-display text-2xl font-bold text-foreground">More free website tools</h2>
            <a href="/tools" className="text-sm font-medium text-primary hover:underline">See all tools</a>
          </div>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {TOOL_GROUPS.map((g) => (
              <div key={g.question}>
                <h3 className="border-b pb-2 font-display text-base font-semibold text-foreground">{g.question}</h3>
                <ul className="mt-1">
                  {g.tools.map((t) => (
                    <li key={t.href}>
                      <a href={t.href} className="group flex flex-col rounded-md px-2 py-2.5 -mx-2 hover:bg-muted focus-visible:bg-muted">
                        <span className="font-medium text-foreground group-hover:text-primary">{t.label}</span>
                        <span className="text-sm text-muted-foreground">{t.detail}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* How it works: a real sequence, so numbered */}
        <section aria-labelledby="how-heading" className="border-y bg-card">
          <div className="container mx-auto max-w-6xl px-4 py-10 sm:py-14">
            <h2 id="how-heading" className="font-display text-2xl font-bold text-foreground">How the host checker works</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              A lookup takes a few seconds and uses only public internet records. Here's what happens after you press Find Host.
            </p>
            <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((st, i) => (
                <li key={st.title}>
                  <span className="font-display text-sm font-semibold text-primary">Step {i + 1}</span>
                  <h3 className="mt-1 font-display text-lg font-semibold text-foreground">{st.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{st.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Reading the result */}
        <section aria-labelledby="results-heading" className="container mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <h2 id="results-heading" className="font-display text-2xl font-bold text-foreground">What your result means</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            The provider name falls into one of four kinds. Each tells you something different about where the website really lives.
          </p>
          <div className="mt-6 overflow-x-auto rounded-lg border bg-card">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold text-foreground">The result is…</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-foreground">What it means</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-foreground">What to do next</th>
                </tr>
              </thead>
              <tbody>
                {RESULT_TYPES.map((r) => (
                  <tr key={r.kind} className="border-t align-top">
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">{r.kind}</span>
                      <span className="block text-xs text-muted-foreground">{r.examples}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{r.means}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.next}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6">
            <p className="text-sm text-muted-foreground">
              Each provider page lists the nameservers, headers and IP ranges that identify it, and when a result points to a CDN instead of the real host:
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {PROVIDERS.map((p) => (
                <li key={p.href}>
                  <a href={p.href} className="inline-block rounded-full border bg-card px-3 py-1.5 text-sm text-foreground hover:border-primary hover:text-primary">
                    {p.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/hosts" className="inline-block px-2 py-1.5 text-sm font-medium text-primary hover:underline">All {ALL_PROVIDERS.length} providers</a>
              </li>
            </ul>
          </div>
        </section>

        {/* Why people check */}
        <section aria-labelledby="why-heading" className="border-y bg-card">
          <div className="container mx-auto max-w-6xl px-4 py-10 sm:py-14">
            <h2 id="why-heading" className="font-display text-2xl font-bold text-foreground">Why people check who hosts a website</h2>
            <div className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {USE_CASES.map((u) => (
                <div key={u.title}>
                  <h3 className="font-display text-base font-semibold text-foreground">{u.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{u.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Latest from the blog */}
        <section aria-labelledby="blog-heading">
          <div className="container mx-auto max-w-6xl px-4 py-10 sm:py-14">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="blog-heading" className="font-display text-2xl font-bold text-foreground">From the blog</h2>
              <a href="/guides" className="text-sm font-medium text-primary hover:underline">All blog posts</a>
            </div>
            <ul className="mt-6 grid gap-x-10 gap-y-2 md:grid-cols-2">
              {LATEST.map((g) => (
                <li key={g.path} className="border-b last:border-b-0 md:[&:nth-last-child(2)]:border-b-0">
                  <a href={g.path} className="group block py-4">
                    <span className="font-display font-semibold text-foreground group-hover:text-primary">{g.h1}</span>
                    <span className="mt-1 block text-sm text-muted-foreground line-clamp-2">{g.description}</span>
                    {g.dateModified && (
                      <span className="mt-1 block text-xs text-muted-foreground">Updated {formatDate(g.dateModified)}</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <FAQSection />

        {/* Who's behind it */}
        <section className="container mx-auto max-w-3xl px-4 pb-14">
          <div className="rounded-lg border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
            Site Host Finder is built and maintained by{" "}
            <a href={AUTHOR.url} className="font-medium text-foreground underline underline-offset-2 hover:text-primary">{AUTHOR.name}</a>. Every lookup
            uses live, public data (DNS, IP registration and the site's own response), and the{" "}
            <a href="/guides" className="text-primary hover:underline">blog</a> explains how to read it. Found a wrong result?{" "}
            <a href="mailto:contact@sitehostfinder.online" className="text-primary hover:underline">Tell us</a>.
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
