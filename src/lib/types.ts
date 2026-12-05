export interface HostingResult {
  domain: string;
  ipAddress: string;
  hostingProvider: string;
  serverLocation: {
    country: string;
    city: string;
    lat: number;
    lon: number;
    isp: string;
    org: string;
    /** e.g. "AS13335 Cloudflare, Inc." */
    asn?: string;
  };
  /** True when the lookup was for an IP address rather than a domain. */
  isIp?: boolean;
  /** Reverse IP data (PTR + other domains on the IP), returned when requested. */
  reverse?: {
    ptr: string[];
    domains: string[];
    source: string;
    note?: string;
  };
  dns: {
    a: string[];
    aaaa: string[];
    ns: string[];
    mx: string[];
    txt: string[];
    cname: string[];
  };
  siteStatus: {
    isUp: boolean;
    statusCode: number;
    responseTime: number;
  };
  ssl: {
    issuer: string;
    protocol: string;
    validFrom: string;
    validTo: string;
    /** Present when certificate details were fetched from CT logs. */
    daysLeft?: number;
    names?: string[];
    source?: string;
    https?: boolean;
  };
  securityHeaders: {
    hsts: boolean;
    xFrameOptions: boolean;
    csp: boolean;
    xContentType: boolean;
    referrerPolicy: boolean;
    permissionsPolicy: boolean;
  };
  securityGrade: string;
  technologies: {
    cms: string[];
    frameworks: string[];
    cdn: string[];
    analytics: string[];
    server: string[];
    javascript: string[];
  };
  performance: {
    ttfb: number;
    contentLength: number;
    grade: string;
  };
  favicon: string;
  emailProvider: string;
  screenshot: string;
  whois: null | {
    registrar: string;
    createdDate: string;
    expiryDate: string;
    updatedDate: string;
    domainAge: string;
    registrant: string;
  };
}
