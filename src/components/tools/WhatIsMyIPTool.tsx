import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Globe } from "lucide-react";

export function WhatIsMyIPTool() {
  const [ip, setIp] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetch("https://api.ipify.org?format=json")
      .then((r) => r.json())
      .then((d) => setIp(d.ip))
      .catch(() => setIp(""))
      .finally(() => setLoading(false));
  }, []);

  const lookup = (value: string) => {
    const v = value.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0];
    if (v) navigate(`/results/${encodeURIComponent(v)}?view=ip`);
  };

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-500">
        <Globe className="h-7 w-7 text-white" />
      </div>
      {loading ? (
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      ) : ip ? (
        <>
          <p className="text-sm text-muted-foreground">Your public IPv4 address</p>
          <p className="font-mono text-2xl font-bold text-foreground">{ip}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(ip); setCopied(true); }}>
              {copied ? "Copied" : "Copy IP"}
            </Button>
            <Button variant="outline" size="sm" onClick={() => lookup(ip)}>Look up my network</Button>
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">We couldn't detect your IP (an ad or privacy blocker may be blocking the request).</p>
      )}

      <form
        onSubmit={(e) => { e.preventDefault(); lookup(query); }}
        className="mt-2 flex w-full max-w-lg flex-col gap-2 border-t pt-4 sm:flex-row"
      >
        <Input
          aria-label="IP address or domain to look up"
          placeholder="Look up any IP or domain (e.g. 8.8.8.8)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" disabled={!query.trim()}>Look up</Button>
      </form>
      <p className="text-xs text-muted-foreground">Shows the network owner (ASN), hosting provider, location and reverse DNS.</p>
    </div>
  );
}
