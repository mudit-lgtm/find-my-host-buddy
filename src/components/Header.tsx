import { Globe, Menu } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useState } from "react";

// Every tool is visible in the header (second row), not hidden in a dropdown.
const TOOLS = [
  { label: "Host checker", href: "/" },
  { label: "DNS lookup", href: "/tools/dns-lookup" },
  { label: "WHOIS", href: "/tools/whois-lookup" },
  { label: "IP checker", href: "/tools/ip-checker" },
  { label: "Reverse IP", href: "/tools/reverse-ip-lookup" },
  { label: "SSL checker", href: "/tools/ssl-checker" },
  { label: "HTTP headers", href: "/tools/http-headers" },
  { label: "CMS detector", href: "/tools/cms-detector" },
  { label: "Down checker", href: "/tools/website-down-checker" },
  { label: "Port checker", href: "/tools/port-checker" },
  { label: "Compare", href: "/tools/domain-compare" },
];

const NAV = [
  { label: "All tools", href: "/tools" },
  { label: "Blog", href: "/guides" },
  { label: "Hosting providers", href: "/hosts" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur">
      <div className="container max-w-6xl mx-auto flex h-14 items-center justify-between px-4">
        <a href="/" className="flex items-center gap-2 font-display font-bold text-lg text-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
            <Globe className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
          </span>
          Site Host Finder
        </a>

        <nav aria-label="Main" className="hidden md:flex items-center gap-1">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive(n.href) ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80 overflow-y-auto">
            <SheetTitle className="font-display">Menu</SheetTitle>
            <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
              {NAV.map((n) => (
                <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-md text-base font-medium text-foreground hover:bg-muted">
                  {n.label}
                </a>
              ))}
              <p className="mt-5 mb-1 px-3 text-sm font-semibold text-muted-foreground">Tools</p>
              {TOOLS.map((t) => (
                <a key={t.href} href={t.href} onClick={() => setOpen(false)} className="px-3 py-2 rounded-md text-sm text-foreground hover:bg-muted">{t.label}</a>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>

      {/* Tool bar: all tools one click away. Scrolls sideways on small screens. */}
      <nav aria-label="Tools" className="border-t bg-background/60">
        <ul className="container max-w-6xl mx-auto flex gap-1 overflow-x-auto px-4 py-1.5 text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TOOLS.map((t) => (
            <li key={t.href} className="shrink-0">
              <a
                href={t.href}
                aria-current={isActive(t.href) ? "page" : undefined}
                className={`block whitespace-nowrap rounded-md px-2.5 py-1 transition-colors ${
                  isActive(t.href) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {t.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
