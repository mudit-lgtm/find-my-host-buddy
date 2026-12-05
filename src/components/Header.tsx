import { Globe, Menu, ChevronDown } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { TOOL_ROUTES } from "@/lib/seo/keywordMap";

const toolLinks = TOOL_ROUTES.map((r) => ({ label: r.h1.split(" — ")[0], href: r.path }));

const NAV = [
  { label: "Blog", href: "/guides", match: "/guides" },
  { label: "Hosting providers", href: "/hosts", match: "/hosts" },
  { label: "About", href: "/about", match: "/about" },
  { label: "Contact", href: "/contact", match: "/contact" },
];

const linkBase = "px-3 py-2 rounded-md text-sm font-medium transition-colors";
const linkIdle = "text-muted-foreground hover:text-foreground hover:bg-muted";
const linkActive = "text-foreground bg-muted";

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isActive = (match: string) => pathname === match || pathname.startsWith(`${match}/`);
  const toolsActive = pathname.startsWith("/tools");

  return (
    <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur">
      <div className="container max-w-6xl mx-auto flex h-14 items-center justify-between px-4">
        <a href="/" className="flex items-center gap-2 font-display font-bold text-lg text-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
            <Globe className="h-4 w-4 text-primary-foreground" />
          </span>
          Site Host Finder
        </a>

        <nav aria-label="Main" className="hidden md:flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger className={`${linkBase} ${toolsActive ? linkActive : linkIdle} flex items-center gap-1 outline-none`}>
              Tools <ChevronDown className="h-3 w-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64 max-h-[70vh] overflow-y-auto">
              <DropdownMenuItem asChild>
                <a href="/" className="font-medium">Host checker</a>
              </DropdownMenuItem>
              {toolLinks.map((link) => (
                <DropdownMenuItem key={link.href} asChild>
                  <a href={link.href}>{link.label}</a>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <a href="/tools" className="font-medium text-primary">All tools</a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              aria-current={isActive(n.match) ? "page" : undefined}
              className={`${linkBase} ${isActive(n.match) ? linkActive : linkIdle}`}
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
              <a href="/" onClick={() => setOpen(false)} className="px-3 py-2 rounded-md text-sm text-foreground hover:bg-muted">Host checker</a>
              {toolLinks.map((link) => (
                <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="px-3 py-2 rounded-md text-sm text-foreground hover:bg-muted">{link.label}</a>
              ))}
              <a href="/tools" onClick={() => setOpen(false)} className="px-3 py-2 rounded-md text-sm font-medium text-primary hover:bg-muted">All tools</a>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
