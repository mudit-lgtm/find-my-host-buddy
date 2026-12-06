// Tiny, dependency-free Markdown renderer for article bodies.
// Supports: ## / ### headings, paragraphs, - and 1. lists, | tables |,
// ``` code blocks, > notes, and inline **bold**, `code`, [links](/path).
// Output is plain React elements, so it renders identically on the server
// (prerender) and in the browser (hydration).
import { Fragment, type ReactNode } from "react";

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith("**")) {
      out.push(<strong key={key} className="font-semibold text-foreground">{inline(tok.slice(2, -2), key)}</strong>);
    } else if (tok.startsWith("`")) {
      out.push(<code key={key} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">{tok.slice(1, -1)}</code>);
    } else {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/)!;
      const external = lm[2].startsWith("http");
      out.push(
        <a
          key={key}
          href={lm[2]}
          className="text-primary underline-offset-2 hover:underline"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {lm[1]}
        </a>,
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function extractHeadings(md: string): { id: string; text: string }[] {
  return md
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => ({ id: slugify(l.slice(3)), text: l.slice(3).trim() }));
}

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;

  while (i < lines.length) {
    const line = lines[i];
    const key = `b${k++}`;

    if (!line.trim()) { i++; continue; }

    if (line.startsWith("```")) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      blocks.push(
        <pre key={key} className="my-5 overflow-x-auto rounded-lg border bg-muted/50 p-4 text-sm leading-relaxed">
          <code className="font-mono text-foreground">{buf.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // Figure: ![alt text](/path.webp "Caption"){1500x700}
    const img = line.match(/^!\[([^\]]+)\]\((\S+?)(?:\s+"([^"]+)")?\)(?:\{(\d+)x(\d+)\})?\s*$/);
    if (img) {
      const [, alt, src, caption, w, h] = img;
      blocks.push(
        <figure key={key} className="my-8 lg:-mx-24">
          <a href={src} target="_blank" rel="noopener" aria-label={`Open full-size image: ${alt}`} className="block">
          <img
            src={src}
            alt={alt}
            width={w ? Number(w) : undefined}
            height={h ? Number(h) : undefined}
            loading={k <= 2 ? "eager" : "lazy"}
            decoding="async"
            className="h-auto w-full rounded-lg border bg-white"
          />
          </a>
          {caption && <figcaption className="mt-2 text-center text-sm text-muted-foreground">{inline(caption, key)}</figcaption>}
        </figure>,
      );
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      const t = line.slice(3).trim();
      blocks.push(<h2 key={key} id={slugify(t)} className="mt-10 mb-3 scroll-mt-20 font-display text-2xl font-bold text-foreground">{t}</h2>);
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      const t = line.slice(4).trim();
      blocks.push(<h3 key={key} className="mt-7 mb-2 font-display text-lg font-semibold text-foreground">{t}</h3>);
      i++;
      continue;
    }

    if (line.startsWith("> ")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) buf.push(lines[i++].slice(2));
      blocks.push(
        <aside key={key} className="my-5 rounded-lg border-l-4 border-primary bg-primary/5 px-4 py-3 text-sm leading-relaxed text-foreground">
          {inline(buf.join(" "), key)}
        </aside>,
      );
      continue;
    }

    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        const cells = lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [head, ...body] = rows;
      blocks.push(
        <div key={key} className="my-6 overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>{head.map((h, j) => <th key={j} scope="col" className="px-3 py-2 text-left font-semibold text-foreground">{inline(h, `${key}h${j}`)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri} className="border-t align-top">
                  {r.map((c, ci) => <td key={ci} className="px-3 py-2 text-muted-foreground">{inline(c, `${key}r${ri}c${ci}`)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (/^- /.test(line) || /^\d+\. /.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\d+\. /.test(lines[i]) : /^- /.test(lines[i]))) {
        items.push(lines[i].replace(ordered ? /^\d+\. / : /^- /, ""));
        i++;
      }
      const Tag = ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={key} className={`my-4 space-y-2 pl-6 text-muted-foreground leading-relaxed ${ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((it, j) => <li key={j}>{inline(it, `${key}-${j}`)}</li>)}
        </Tag>,
      );
      continue;
    }

    const buf: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(## |### |> |\||- |\d+\. |```|!\[)/.test(lines[i])
    ) buf.push(lines[i++]);
    blocks.push(<p key={key} className="my-4 text-muted-foreground leading-relaxed">{inline(buf.join(" "), key)}</p>);
  }

  return <Fragment>{blocks}</Fragment>;
}
