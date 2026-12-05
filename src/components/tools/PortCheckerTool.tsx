import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { invokeWithRetry } from "@/lib/invokeWithRetry";
import { Loader2, CheckCircle2, XCircle, ShieldQuestion } from "lucide-react";

interface PortResult {
  host: string;
  ip: string;
  port: number;
  status: "open" | "closed" | "filtered" | "untestable";
  ms: number;
  detail: string;
  error?: string;
}

const COMMON = [
  { port: 80, label: "80 HTTP" },
  { port: 443, label: "443 HTTPS" },
  { port: 22, label: "22 SSH" },
  { port: 21, label: "21 FTP" },
  { port: 3306, label: "3306 MySQL" },
  { port: 3389, label: "3389 RDP" },
];

const STYLE: Record<PortResult["status"], { box: string; icon: JSX.Element; title: string }> = {
  open: { box: "bg-green-50 border-green-200", icon: <CheckCircle2 className="h-6 w-6 text-green-600" />, title: "OPEN" },
  closed: { box: "bg-red-50 border-red-200", icon: <XCircle className="h-6 w-6 text-red-600" />, title: "CLOSED" },
  filtered: { box: "bg-amber-50 border-amber-200", icon: <ShieldQuestion className="h-6 w-6 text-amber-600" />, title: "FILTERED / NO RESPONSE" },
  untestable: { box: "bg-muted border-border", icon: <ShieldQuestion className="h-6 w-6 text-muted-foreground" />, title: "CAN'T TEST" },
};

export function PortCheckerTool() {
  const [host, setHost] = useState("");
  const [port, setPort] = useState("443");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PortResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (h: string, p: string) => {
    const cleanHost = h.trim().replace(/^(https?:\/\/)?/, "").split("/")[0];
    const n = Number(p);
    if (!cleanHost) return;
    if (!Number.isInteger(n) || n < 1 || n > 65535) {
      setError("Enter a port between 1 and 65535.");
      return;
    }
    setLoading(true);
    setResult(null);
    setError(null);
    const { data, error: err } = await invokeWithRetry<PortResult>("hosting-lookup", {
      body: { action: "port", domain: cleanHost, port: n },
      retries: 1,
    });
    if (data && "status" in data && data.status) setResult(data);
    else setError(data?.error || err?.message || "The port test service didn't respond. Please try again in a minute.");
    setLoading(false);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(host, port);
  };

  const s = result ? STYLE[result.status] : null;

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2">
        <Input aria-label="Host or IP address" placeholder="Host or IP (e.g. example.com)" value={host} onChange={(e) => setHost(e.target.value)} className="flex-1" />
        <Input aria-label="Port number" placeholder="Port" type="number" min={1} max={65535} value={port} onChange={(e) => setPort(e.target.value)} className="sm:w-28" />
        <Button type="submit" disabled={loading || !host.trim()}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Check port"}
        </Button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        <span className="self-center text-xs text-muted-foreground mr-1">Common:</span>
        {COMMON.map((c) => (
          <button
            key={c.port}
            type="button"
            onClick={() => { setPort(String(c.port)); if (host.trim()) run(host, String(c.port)); }}
            className="text-xs px-2.5 py-1 rounded-full border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40"
          >
            {c.label}
          </button>
        ))}
      </div>

      {error && <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

      {result && s && (
        <div className={`rounded-xl border p-4 flex items-start gap-3 ${s.box}`}>
          {s.icon}
          <div className="text-left">
            <p className="font-semibold text-foreground">
              Port {result.port} is {s.title} on {result.host}
            </p>
            <p className="text-sm text-muted-foreground">{result.detail}</p>
            <p className="mt-1 text-xs text-muted-foreground font-mono">
              Tested {result.ip}:{result.port}{result.ms > 0 ? ` · ${result.ms} ms` : ""} · TCP connect from our server
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
