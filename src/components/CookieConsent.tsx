import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

/**
 * Cookie consent.
 * - EEA / UK / Switzerland: Google's certified CMP (AdSense "Privacy & messaging")
 *   collects TCF consent. We detect it via __tcfapi and stay out of the way.
 * - Everyone else: this banner. Choices update Google Consent Mode v2 and, if
 *   advertising is declined, request non-personalised ads.
 * Re-open from anywhere with: window.dispatchEvent(new Event("open-cookie-settings")).
 */

const KEY = "shf-consent-v1";
type Choice = { ads: boolean; analytics: boolean; ts: string };

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    __tcfapi?: (cmd: string, version: number, cb: (data: { gdprApplies?: boolean }, ok: boolean) => void) => void;
    googlefc?: { callbackQueue: unknown[]; showRevocationMessage: () => void };
    adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number };
  }
}

function read(): Choice | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

function apply(c: Choice) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* storage unavailable: the choice still applies for this page view */
  }
  const v = (on: boolean) => (on ? "granted" : "denied");
  window.gtag?.("consent", "update", {
    ad_storage: v(c.ads),
    ad_user_data: v(c.ads),
    ad_personalization: v(c.ads),
    analytics_storage: v(c.analytics),
  });
  const q = (window.adsbygoogle = window.adsbygoogle || []);
  q.requestNonPersonalizedAds = c.ads ? 0 : 1;
}

/** Resolves true when Google's TCF CMP is active for this visitor (GDPR applies). */
function googleCmpApplies(timeoutMs = 2500): Promise<boolean> {
  return new Promise((resolve) => {
    const start = Date.now();
    const poll = () => {
      if (typeof window.__tcfapi === "function") {
        window.__tcfapi("ping", 2, (data) => resolve(Boolean(data?.gdprApplies)));
        return;
      }
      if (Date.now() - start > timeoutMs) return resolve(false);
      setTimeout(poll, 250);
    };
    poll();
  });
}

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [ads, setAds] = useState(true);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const existing = read();
    if (existing) {
      setAds(existing.ads);
      setAnalytics(existing.analytics);
    } else {
      googleCmpApplies().then((tcf) => {
        if (!cancelled && !tcf) setOpen(true);
      });
    }

    const reopen = async () => {
      if (await googleCmpApplies(300)) {
        const fc = window.googlefc;
        if (fc) fc.callbackQueue.push(fc.showRevocationMessage);
        return;
      }
      setCustom(true);
      setOpen(true);
    };
    window.addEventListener("open-cookie-settings", reopen);
    return () => {
      cancelled = true;
      window.removeEventListener("open-cookie-settings", reopen);
    };
  }, []);

  const save = (c: { ads: boolean; analytics: boolean }) => {
    apply({ ...c, ts: new Date().toISOString() });
    setOpen(false);
    setCustom(false);
  };

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="false" aria-labelledby="cookie-title" className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4">
      <div className="mx-auto max-w-3xl rounded-xl border bg-card p-4 shadow-lg sm:p-5">
        <h2 id="cookie-title" className="font-display text-base font-semibold text-foreground">Cookies on Site Host Finder</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          We use cookies to show ads from Google AdSense and to measure how the site is used. Google may use them to
          personalise the ads you see. The tools work whether you accept or not. Read the{" "}
          <a href="/privacy" className="text-primary underline-offset-2 hover:underline">privacy policy</a> or Google's{" "}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-2 hover:underline">
            how Google uses data from sites that use its services
          </a>.
        </p>

        {custom && (
          <div className="mt-4 space-y-3 rounded-lg border bg-background p-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Strictly necessary</p>
                <p className="text-xs text-muted-foreground">Remembers this choice. Always on.</p>
              </div>
              <Switch checked disabled aria-label="Strictly necessary storage, always on" />
            </div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <label htmlFor="c-ads" className="text-sm font-medium text-foreground">Personalised advertising</label>
                <p className="text-xs text-muted-foreground">Off means Google shows non-personalised ads only.</p>
              </div>
              <Switch id="c-ads" checked={ads} onCheckedChange={setAds} />
            </div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <label htmlFor="c-an" className="text-sm font-medium text-foreground">Analytics</label>
                <p className="text-xs text-muted-foreground">Anonymous usage statistics that help us improve the tools.</p>
              </div>
              <Switch id="c-an" checked={analytics} onCheckedChange={setAnalytics} />
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {custom ? (
            <Button variant="outline" onClick={() => save({ ads, analytics })}>Save choices</Button>
          ) : (
            <Button variant="ghost" onClick={() => setCustom(true)}>Choose</Button>
          )}
          <Button variant="outline" onClick={() => save({ ads: false, analytics: false })}>Reject non-essential</Button>
          <Button onClick={() => save({ ads: true, analytics: true })}>Accept all</Button>
        </div>
      </div>
    </div>
  );
}
