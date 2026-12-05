import { SearchBar } from "@/components/SearchBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FAQSection } from "@/components/FAQSection";
import { SeoHead } from "@/components/SeoHead";
import { HOME_ROUTE } from "@/lib/seo/keywordMap";
import { PROVIDERS as ALL_PROVIDERS } from "@/lib/content/providers";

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

const GUIDES = [
  { label: "The checker says Cloudflare. Now what?", href: "/guides/website-behind-cloudflare-find-real-host" },
  { label: "Where is my own website hosted?", href: "/guides/find-who-hosts-your-own-website" },
  { label: "Five ways to find where a website is hosted", href: "/guides/how-to-find-where-a-website-is-hosted" },
];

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
                      <p className="text-xs text-muted-foreground/80">{t.note}</p>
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

        {/* Reading the result: provider pages + guides */}
        <section aria-labelledby="read-heading" className="border-y bg-card">
          <div className="container mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:py-12 lg:grid-cols-2">
            <div>
              <h2 id="read-heading" className="font-display text-xl font-bold text-foreground">Got a result? See what it means</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Each provider page lists the nameservers, headers and IP ranges that identify it, and when a result points to a CDN instead of the real host.
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {PROVIDERS.map((p) => (
                  <li key={p.href}>
                    <a href={p.href} className="inline-block rounded-full border bg-background px-3 py-1.5 text-sm text-foreground hover:border-primary hover:text-primary">
                      {p.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="/hosts" className="inline-block px-2 py-1.5 text-sm font-medium text-primary hover:underline">All {ALL_PROVIDERS.length} providers</a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-foreground">Guides</h2>
              <ul className="mt-3 divide-y">
                {GUIDES.map((g) => (
                  <li key={g.href}>
                    <a href={g.href} className="block py-3 text-foreground hover:text-primary">{g.label}</a>
                  </li>
                ))}
              </ul>
              <a href="/guides" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">All guides</a>
            </div>
          </div>
        </section>

        <FAQSection />
      </main>

      <Footer />
    </div>
  );
};

export default Index;
