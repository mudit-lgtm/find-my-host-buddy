import { ResultCard } from "@/components/ResultCard";
import { Badge } from "@/components/ui/badge";
import { Lock } from "lucide-react";
import type { HostingResult } from "@/lib/types";

function fmt(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toISOString().slice(0, 10);
}

/** Certificate details: HTTPS status from the live fetch, issuer/dates from CT logs. */
export function CertificateSection({ data }: { data: HostingResult }) {
  const ssl = data.ssl;
  const https = ssl.https ?? ssl.protocol !== "None";
  const hasCert = Boolean(ssl.validTo);
  const days = ssl.daysLeft;
  const tone = days === undefined ? "default" : days < 0 ? "destructive" : days < 14 ? "destructive" : "default";

  return (
    <ResultCard title="SSL / TLS certificate" icon={Lock} accentColor="bg-emerald-500">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={https ? "default" : "destructive"}>{https ? "HTTPS works" : "No working HTTPS"}</Badge>
        {hasCert && days !== undefined && (
          <Badge variant={tone}>{days < 0 ? "Expired" : `${days} days left`}</Badge>
        )}
      </div>

      {hasCert ? (
        <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="text-muted-foreground">Issuer</dt>
          <dd className="font-medium text-foreground break-words">{ssl.issuer}</dd>
          <dt className="text-muted-foreground">Valid from</dt>
          <dd className="font-mono text-foreground">{fmt(ssl.validFrom)}</dd>
          <dt className="text-muted-foreground">Expires</dt>
          <dd className="font-mono text-foreground">{fmt(ssl.validTo)}</dd>
          {ssl.names && ssl.names.length > 0 && (
            <>
              <dt className="text-muted-foreground">Covers</dt>
              <dd className="font-mono text-xs text-foreground break-words">{ssl.names.join(", ")}</dd>
            </>
          )}
        </dl>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          {https
            ? "The site's certificate is trusted by browsers. Issuer and expiry details weren't available from the certificate logs for this lookup."
            : "The site didn't respond over HTTPS, so there is no certificate to inspect."}
        </p>
      )}

      {ssl.source && (
        <p className="mt-4 text-xs text-muted-foreground">
          HTTPS status is checked live. Certificate details come from public {ssl.source}, which list the latest
          certificate issued for this domain.
        </p>
      )}
    </ResultCard>
  );
}
