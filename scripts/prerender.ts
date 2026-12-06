// Postbuild prerender: renders every route in ALL_ROUTES through the real <App>
// with react-dom/server (SSR + StaticRouter), then clones dist/index.html into
// dist/<path>/index.html with per-route head tags and exactly ONE JSON-LD set.
// The static HTML equals what users see; src/main.tsx hydrates #root on load.
//
// Vercel serves the per-route index.html for Googlebot, ChatGPT, Perplexity, etc.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { resolve } from "path";
import { tmpdir } from "os";
import { build } from "esbuild";
import { ALL_ROUTES, BASE_URL, type RouteContent } from "../src/lib/seo/keywordMap.ts";
import { AUTHOR } from "../src/lib/content/author.ts";

const DIST = resolve("dist");
const TEMPLATE_PATH = resolve(DIST, "index.html");

if (!existsSync(TEMPLATE_PATH)) {
  console.error("dist/index.html not found. Run `vite build` first.");
  process.exit(1);
}

const template = readFileSync(TEMPLATE_PATH, "utf8");

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ---------- JSON-LD (single source of truth: this file) ----------
// Exactly ONE schema set per route:
//   home          → WebApplication + Organization + WebSite (no SearchAction)
//   tool pages    → WebApplication + BreadcrumbList (Home > page) + FAQPage (visible FAQs)
//   guides/policy → WebPage only (no fabricated dates)
// ---------- Structured data ----------
// One JSON-LD @graph per page. Site-wide entities (Organization, WebSite,
// Person) have stable @ids so every page can reference them.
const ORG_ID = `${BASE_URL}/#organization`;
const SITE_ID = `${BASE_URL}/#website`;
const PERSON_ID = `${BASE_URL}/about#person`;

const ORGANIZATION = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Site Host Finder",
  url: `${BASE_URL}/`,
  logo: { "@type": "ImageObject", url: `${BASE_URL}/favicon.svg` },
  email: "contact@sitehostfinder.online",
  founder: { "@id": PERSON_ID },
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "contact@sitehostfinder.online", availableLanguage: "English" },
};
const WEBSITE = {
  "@type": "WebSite",
  "@id": SITE_ID,
  name: "Site Host Finder",
  url: `${BASE_URL}/`,
  inLanguage: "en",
  publisher: { "@id": ORG_ID },
};
const PERSON = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: AUTHOR.name,
  url: `${BASE_URL}${AUTHOR.url}`,
  jobTitle: "Founder and developer",
  worksFor: { "@id": ORG_ID },
  sameAs: [AUTHOR.github],
};

const HUBS: Record<string, { name: string; prefix: string }> = {
  "/tools": { name: "Tools", prefix: "/tools/" },
  "/guides": { name: "Blog", prefix: "/guides/" },
  "/hosts": { name: "Hosting providers", prefix: "/hosts/" },
};

function crumbs(url: string, trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${BASE_URL}${c.path === "/" ? "/" : c.path}`,
    })),
  };
}

function faqPage(route: RouteContent, url: string) {
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: route.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

function buildSchemas(route: RouteContent, url: string): string {
  const graph: Record<string, unknown>[] = [WEBSITE, ORGANIZATION, PERSON];
  const page = (type: string, extra: Record<string, unknown> = {}) => ({
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: route.title,
    description: route.description,
    inLanguage: "en",
    isPartOf: { "@id": SITE_ID },
    ...(route.dateModified ? { dateModified: route.dateModified } : {}),
    ...extra,
  });

  if (route.category === "home") {
    graph.push(page("WebPage", { about: { "@id": ORG_ID } }));
    if (route.faqs.length) graph.push(faqPage(route, url));
  } else if (route.category === "tool") {
    graph.push(page("WebPage", { breadcrumb: { "@id": `${url}#breadcrumb` } }), crumbs(url, [{ name: "Tools", path: "/tools" }, { name: route.h1, path: route.path }]));
    if (route.faqs.length) graph.push(faqPage(route, url));
  } else if (HUBS[route.path]) {
    const hub = HUBS[route.path];
    const items = ALL_ROUTES.filter((r) => r.path.startsWith(hub.prefix) && !r.noindex);
    graph.push(
      page("CollectionPage", { breadcrumb: { "@id": `${url}#breadcrumb` }, mainEntity: { "@id": `${url}#list` } }),
      {
        "@type": "ItemList",
        "@id": `${url}#list`,
        numberOfItems: items.length,
        itemListElement: items.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: `${BASE_URL}${r.path}`, name: r.h1 })),
      },
      crumbs(url, [{ name: hub.name, path: route.path }]),
    );
  } else if (route.category === "guide" && route.schemaType === "Article") {
    const section = route.section === "hosts" ? { name: "Hosting providers", path: "/hosts" } : { name: "Blog", path: "/guides" };
    const words = (route.body || "").split(/\s+/).filter(Boolean).length;
    graph.push(
      page("WebPage", { breadcrumb: { "@id": `${url}#breadcrumb` }, ...(route.image ? { primaryImageOfPage: { "@id": `${url}#primaryimage` } } : {}) }),
      {
        "@type": route.section === "hosts" ? "Article" : "BlogPosting",
        "@id": `${url}#article`,
        headline: route.h1,
        description: route.description,
        url,
        mainEntityOfPage: { "@id": `${url}#webpage` },
        isPartOf: { "@id": `${url}#webpage` },
        inLanguage: "en",
        articleSection: section.name,
        keywords: route.keywords.join(", ") || undefined,
        wordCount: words || undefined,
        datePublished: route.datePublished,
        dateModified: route.dateModified,
        author: { "@id": PERSON_ID },
        publisher: { "@id": ORG_ID },
        ...(route.image ? { image: { "@id": `${url}#primaryimage` } } : {}),
      },
      crumbs(url, [section, { name: route.h1, path: route.path }]),
    );
    if (route.image) {
      graph.push({
        "@type": "ImageObject",
        "@id": `${url}#primaryimage`,
        url: `${BASE_URL}${route.image.src}`,
        contentUrl: `${BASE_URL}${route.image.src}`,
        width: route.image.width,
        height: route.image.height,
        caption: route.image.alt,
      });
    }
    if (route.faqs.length) graph.push(faqPage(route, url));
  } else if (route.path === "/about") {
    graph.push(
      page("AboutPage", { mainEntity: { "@id": PERSON_ID }, about: { "@id": ORG_ID }, breadcrumb: { "@id": `${url}#breadcrumb` } }),
      crumbs(url, [{ name: "About", path: "/about" }]),
    );
  } else if (route.path === "/contact") {
    graph.push(page("ContactPage", { about: { "@id": ORG_ID }, breadcrumb: { "@id": `${url}#breadcrumb` } }), crumbs(url, [{ name: "Contact", path: "/contact" }]));
  } else {
    graph.push(page("WebPage", { breadcrumb: { "@id": `${url}#breadcrumb` } }), crumbs(url, [{ name: route.h1, path: route.path }]));
  }

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}

// ---------- SSR bundle ----------
// The app reads import.meta.env (Vite-injected), which is undefined under plain
// Node — so the SSR entry is bundled with esbuild and the env vars are inlined.
function loadEnvFile(): Record<string, string> {
  const env: Record<string, string> = {};
  try {
    const raw = readFileSync(resolve(".env"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    // No .env — define stays empty; SSR still works for non-API components.
  }
  return env;
}

const env = loadEnvFile();
const SSR_BUNDLE = resolve(tmpdir(), "shf-ssr-bundle.mjs");

await build({
  entryPoints: [resolve("scripts/ssr-entry.tsx")],
  outfile: SSR_BUNDLE,
  bundle: true,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  alias: { "@": resolve("src") },
  define: {
    "import.meta.env": JSON.stringify({ ...env, MODE: "production", DEV: false, PROD: true, SSR: true }),
    "process.env.NODE_ENV": '"production"',
  },
  loader: { ".css": "empty", ".svg": "empty", ".png": "empty", ".jpg": "empty" },
  logLevel: "warning",
  // react-dom/server's Node build calls require("stream"); ESM output has no
  // require, so provide one via createRequire.
  banner: { js: 'import { createRequire as __cr } from "module"; const require = __cr(import.meta.url);' },
});

const { renderRoute } = await import(SSR_BUNDLE);

// ---------- Head rewriting ----------
// Helmet tags from SeoHead replace the template's static SEO tags; JSON-LD is
// appended once. Non-SEO tags (icons, sitemap link, theme-color, AdSense) stay.
function stripTemplateSeoTags(html: string): string {
  return html
    .replace(/<title>[^<]*<\/title>/i, "")
    .replace(/<meta name="description"[^>]*>/i, "")
    .replace(/<link rel="canonical"[^>]*>/i, "")
    .replace(/<meta property="og:title"[^>]*>/i, "")
    .replace(/<meta property="og:description"[^>]*>/i, "")
    .replace(/<meta property="og:url"[^>]*>/i, "")
    .replace(/<meta property="og:type"[^>]*>/i, "")
    .replace(/<meta property="og:image"[^>]*>/i, "")
    .replace(/<meta name="twitter:card"[^>]*>/i, "")
    .replace(/<meta name="twitter:title"[^>]*>/i, "")
    .replace(/<meta name="twitter:description"[^>]*>/i, "")
    .replace(/<meta name="twitter:image"[^>]*>/i, "")
    .replace(/<meta name="robots"[^>]*>/i, "")
    // The template's hand-written JSON-LD described the homepage only; every
    // route now gets exactly one generated set from buildSchemas().
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, "");
}

function rewriteForRoute(route: RouteContent): string {
  const url = `${BASE_URL}${route.path === "/" ? "/" : route.path}`;
  const { body, head } = renderRoute(route.path);
  const schemas = buildSchemas(route, url);

  let html = stripTemplateSeoTags(template);
  html = html.replace(/<\/head>/i, `    ${head}\n    ${schemas}\n  </head>`);
  html = html.replace(/<div id="root"><\/div>/, `<div id="root">${body}</div>`);

  if (!html.includes(`<div id="root">${body.slice(0, 40)}`)) {
    throw new Error(`prerender: SSR body not injected for ${route.path}`);
  }
  return html;
}

// SPA shell for client-only routes (/results/*): the original template with no
// prerendered body, so the browser renders Results instead of hydrating the
// homepage markup. vercel.json rewrites /results/* to /app-shell.
writeFileSync(
  resolve(DIST, "app-shell.html"),
  stripTemplateSeoTags(template).replace(/<\/head>/i, `    <meta name="robots" content="noindex, follow" />\n  </head>`),
  "utf8",
);

// Static 404 page (Vercel serves dist/404.html for unknown paths).
{
  const { body, head } = renderRoute("/__not-found__");
  const html = stripTemplateSeoTags(template)
    .replace(/<\/head>/i, `    ${head}\n    <meta name="robots" content="noindex, follow" />\n  </head>`)
    .replace(/<div id="root"><\/div>/, `<div id="root">${body}</div>`);
  writeFileSync(resolve(DIST, "404.html"), html, "utf8");
}

let written = 0;
for (const route of ALL_ROUTES) {
  const html = rewriteForRoute(route);
  if (route.path === "/") {
    writeFileSync(TEMPLATE_PATH, html, "utf8");
  } else {
    const outDir = resolve(DIST, route.path.replace(/^\//, ""));
    mkdirSync(outDir, { recursive: true });
    writeFileSync(resolve(outDir, "index.html"), html, "utf8");
  }
  written++;
}
console.log(`prerender: SSR-rendered ${written} routes (static HTML = hydrated markup)`);
