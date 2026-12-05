import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SeoHead } from "@/components/SeoHead";
import type { RouteContent } from "@/lib/seo/keywordMap";
import { Markdown, extractHeadings } from "@/lib/content/Markdown";
import { AUTHOR, formatDate, readingMinutes } from "@/lib/content/author";
import { ChevronRight } from "lucide-react";

const SECTION_LABEL = {
  guides: { label: "Guides", href: "/guides" },
  hosts: { label: "Hosting providers", href: "/hosts" },
} as const;

export default function GuidePage({ route }: { route: RouteContent }) {
  const section = SECTION_LABEL[route.section ?? "guides"];
  const isHub = route.path === "/guides" || route.path === "/hosts" || route.path === "/tools";
  const headings = route.body && !isHub ? extractHeadings(route.body) : [];

  return (
    <div className="flex min-h-screen flex-col">
      <SeoHead route={route} />
      <Header />
      <main className="flex-1">
        <nav aria-label="Breadcrumb" className="container max-w-3xl mx-auto px-4 pt-4 text-xs text-muted-foreground">
          <ol className="flex items-center gap-1 flex-wrap">
            <li><a href="/" className="hover:text-foreground">Home</a></li>
            {!isHub && (
              <>
                <li><ChevronRight className="h-3 w-3 inline" /></li>
                <li><a href={section.href} className="hover:text-foreground">{section.label}</a></li>
              </>
            )}
            <li><ChevronRight className="h-3 w-3 inline" /></li>
            <li className="text-foreground" aria-current="page">{route.h1}</li>
          </ol>
        </nav>

        <article className="container max-w-3xl mx-auto px-4 py-8 sm:py-10">
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">{route.h1}</h1>

          {!isHub && route.dateModified && (
            <p className="mt-3 text-sm text-muted-foreground">
              By <a href={AUTHOR.url} rel="author" className="font-medium text-foreground hover:underline">{AUTHOR.name}</a>
              {" · "}Updated <time dateTime={route.dateModified}>{formatDate(route.dateModified)}</time>
              {route.body && <>{" · "}{readingMinutes(route.body)} min read</>}
            </p>
          )}

          <p className="mt-5 text-lg text-muted-foreground leading-relaxed">{route.intro}</p>

          {headings.length >= 4 && (
            <nav aria-label="On this page" className="mt-6 rounded-lg border bg-card p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">On this page</p>
              <ol className="space-y-1 text-sm">
                {headings.map((h) => (
                  <li key={h.id}><a href={`#${h.id}`} className="text-primary hover:underline">{h.text}</a></li>
                ))}
              </ol>
            </nav>
          )}

          {route.body ? (
            <div className="mt-4"><Markdown source={route.body} /></div>
          ) : (
            <div className="mt-8 space-y-6">
              {route.sections.map((s) => (
                <section key={s.heading}>
                  <h2 className="font-display text-xl md:text-2xl font-bold mb-3">{s.heading}</h2>
                  <p className="text-muted-foreground leading-relaxed">{s.body}</p>
                </section>
              ))}
            </div>
          )}

          {route.affiliate && (
            <aside className="mt-8 rounded-lg border bg-card p-4 text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">Disclosure:</strong> if you buy hosting through our{" "}
                <a href="/go/hostinger" rel="nofollow sponsored noopener noreferrer" className="text-primary hover:underline">Hostinger link</a>,
                {" "}we may earn a commission at no extra cost to you. It doesn't change what we write, and the
                checklist above works for any provider.
              </p>
            </aside>
          )}

          {route.faqs.length > 0 && (
            <section className="mt-12 pt-8 border-t">
              <h2 className="font-display text-2xl font-bold mb-6">Frequently asked questions</h2>
              <div className="space-y-4">
                {route.faqs.map((f) => (
                  <details key={f.q} className="group rounded-lg border bg-card p-4">
                    <summary className="cursor-pointer font-semibold text-foreground list-none flex justify-between items-center gap-3">
                      {f.q}
                      <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" />
                    </summary>
                    <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {!isHub && (
            <section className="mt-12 rounded-lg border bg-card p-5">
              <p className="font-display font-semibold text-foreground">About the author</p>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                <a href={AUTHOR.url} className="text-primary hover:underline">{AUTHOR.name}</a> is the founder and
                developer of Site Host Finder. He builds and maintains the lookup tools on this site and writes these
                guides from the same DNS, WHOIS and network data the tools use. Spotted a mistake? Email{" "}
                <a href="mailto:contact@sitehostfinder.online" className="text-primary hover:underline">contact@sitehostfinder.online</a>.
              </p>
            </section>
          )}

          {route.related.length > 0 && (
            <section className="mt-12 pt-8 border-t">
              <h2 className="font-display text-xl font-bold mb-4">Related</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {route.related.map((r) => (
                  <li key={r.href}>
                    <a href={r.href} className="block rounded-lg border bg-card p-3 hover:border-primary transition text-sm font-medium">
                      {r.label} <ChevronRight className="inline h-3 w-3 text-muted-foreground" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {route.outbound.length > 0 && (
            <section className="mt-10 pt-6 border-t">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">References</p>
              <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {route.outbound.map((o) => (
                  <li key={o.href}>
                    <a href={o.href} target={o.href.startsWith("http") ? "_blank" : undefined} rel={o.rel || "noopener noreferrer"} className="text-primary hover:underline">
                      {o.label} {o.href.startsWith("http") && "↗"}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </main>
      <Footer />
    </div>
  );
}
