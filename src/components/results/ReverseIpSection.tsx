import { ResultCard } from "@/components/ResultCard";
import { CopyButton } from "@/components/CopyButton";
import { Network } from "lucide-react";
import type { HostingResult } from "@/lib/types";

export function ReverseIpSection({ data }: { data: HostingResult }) {
  const r = data.reverse;
  if (!r) return null;
  const count = r.domains.length;
  const hint =
    count === 0 ? null :
    count === 1 ? "Only one domain found: likely a dedicated IP, VPS or a platform address." :
    count <= 50 ? "A small number of domains: a small shared plan or a server shared by one owner." :
    "Many unrelated domains: typical of shared hosting, or of a CDN/proxy address.";

  return (
    <ResultCard title={`Reverse IP · ${data.ipAddress}`} icon={Network}>
      <div className="space-y-4 text-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reverse DNS (PTR)</p>
          <p className="mt-1 font-mono text-foreground break-all">{r.ptr.length ? r.ptr.join(", ") : "No PTR record"}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Domains seen on this IP {count > 0 && `(${count}${count >= 100 ? "+" : ""})`}
          </p>
          {count > 0 ? (
            <>
              {hint && <p className="mt-1 text-muted-foreground">{hint}</p>}
              <ul className="mt-2 grid max-h-72 gap-1 overflow-y-auto rounded-lg border bg-muted/30 p-3 font-mono text-xs sm:grid-cols-2">
                {r.domains.map((d) => (
                  <li key={d} className="flex items-center gap-1 min-w-0">
                    <a href={`/results/${encodeURIComponent(d)}`} className="truncate text-foreground hover:text-primary">{d}</a>
                    <CopyButton text={d} className="shrink-0" />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-1 text-muted-foreground">{r.note || "No other domains found for this IP."}</p>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Source: {r.source}. Lists come from passive DNS data, so they're a strong sample, not a complete inventory. CDN
          addresses (Cloudflare, Fastly) are shared by huge numbers of sites. See{" "}
          <a href="/guides/website-behind-cloudflare-find-real-host" className="text-primary hover:underline">why that happens</a>.
        </p>
      </div>
    </ResultCard>
  );
}
