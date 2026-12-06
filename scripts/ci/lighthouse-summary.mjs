// Writes a Markdown summary of Lighthouse CI results (scores, Core Web Vitals,
// failing best-practice audits) for the GitHub Actions job summary.
import { readdirSync, readFileSync } from "node:fs";

const dir = ".lighthouseci";
const files = readdirSync(dir).filter((f) => f.startsWith("lhr-") && f.endsWith(".json"));
const pct = (s) => (s == null ? "–" : Math.round(s * 100));
const rows = [];
const issues = new Map();

for (const f of files) {
  const r = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
  const path = new URL(r.finalDisplayedUrl).pathname;
  const c = r.categories;
  const a = r.audits;
  rows.push(
    `| \`${path}\` | ${pct(c.performance.score)} | ${pct(c.accessibility.score)} | ${pct(c["best-practices"].score)} | ${pct(c.seo.score)} | ${a["largest-contentful-paint"].displayValue} | ${a["total-blocking-time"].displayValue} | ${a["cumulative-layout-shift"].displayValue} |`,
  );
  for (const cat of ["best-practices", "accessibility", "performance"]) {
    for (const ref of c[cat].auditRefs) {
      const au = a[ref.id];
      if (ref.weight > 0 && au.score !== null && au.score < 0.9) {
        const key = `${cat}: ${au.title}`;
        if (!issues.has(key)) issues.set(key, { pages: [], detail: au.displayValue || "" });
        issues.get(key).pages.push(path);
      }
    }
  }
}

rows.sort();
let md = "## Lighthouse (mobile)\n\n| Page | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |\n|---|---|---|---|---|---|---|---|\n" + rows.join("\n");
md += "\n\n### Failing audits\n\n";
for (const [k, v] of [...issues].sort()) md += `- **${k}** ${v.detail ? `(${v.detail})` : ""}: ${v.pages.length} page(s)\n`;
console.log(md);
