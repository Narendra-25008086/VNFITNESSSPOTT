import crypto from 'crypto';

export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
export const RATE_LIMIT_MAX_REQUESTS = 8;
export const GLOBAL_RATE_LIMIT_MAX_REQUESTS = 60;
export const DUPLICATE_WINDOW_MS = 2 * 60 * 1000;
const MAX_TRACKED_KEYS = 2000;

const enquiryHits = new Map<string, number[]>();
const recentFingerprints = new Map<string, number>();
let globalHits: number[] = [];

export type HeaderBag = Record<string, string | string[] | undefined>;

export interface RateLimitResult {
  limited: boolean;
  retryAfterSec: number;
}

function getHeaderValue(headers: HeaderBag, name: string): string {
  const raw = headers[name.toLowerCase()] ?? headers[name];
  if (Array.isArray(raw)) return typeof raw[0] === 'string' ? raw[0].trim() : '';
  return typeof raw === 'string' ? raw.trim() : '';
}

export function isValidIpAddress(value: string): boolean {
  if (!value || value.length > 45) return false;
  // IPv4 strict check (0-255 octets)
  const ipv4Match = value.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    return ipv4Match.slice(1).every((oct) => {
      const n = Number(oct);
      return Number.isInteger(n) && n >= 0 && n <= 255;
    });
  }
  // IPv6 check (allows compressed :: notation and hex groups)
  if (value.includes(':') && /^[0-9a-fA-F:]+$/.test(value)) {
    return value.split('::').length <= 2;
  }
  return false;
}

/**
 * Resolves the most trustworthy client IP on Vercel serverless deployments:
 * 1. x-vercel-forwarded-for (set/overwritten by Vercel edge — not spoofable by clients)
 * 2. x-real-ip (set by Vercel edge / trusted reverse proxy)
 * 3. Rightmost IP in x-forwarded-for ONLY when TRUST_PROXY=true
 * 4. Socket remoteAddress
 */
export function getTrustedVercelClientIp(headers: HeaderBag, remoteAddress?: string): string {
  const vercelFwd = getHeaderValue(headers, 'x-vercel-forwarded-for');
  if (vercelFwd) {
    const candidate = vercelFwd.split(',')[0].trim();
    if (isValidIpAddress(candidate)) return candidate;
  }

  const realIp = getHeaderValue(headers, 'x-real-ip');
  if (realIp && isValidIpAddress(realIp)) {
    return realIp;
  }

  if (process.env.TRUST_PROXY === 'true') {
    const xff = getHeaderValue(headers, 'x-forwarded-for');
    if (xff) {
      const parts = xff
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      const rightmost = parts[parts.length - 1];
      if (rightmost && isValidIpAddress(rightmost)) return rightmost;
    }
  }

  if (remoteAddress) {
    const cleaned = remoteAddress.replace(/^::ffff:/, '').trim();
    if (isValidIpAddress(cleaned)) return cleaned;
  }

  return 'unknown';
}

export function hashRateLimitKey(prefix: string, raw: string): string {
  const digest = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 32);
  return `vnf:${prefix}:${digest}`;
}

export function isAllowedOrigin(headers: HeaderBag): boolean {
  const origin = getHeaderValue(headers, 'origin');
  // Non-browser clients (curl, PowerShell, server checks) do not send Origin.
  if (!origin) return true;

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return false;
  }

  if (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:') {
    return false;
  }

  const forwardedHost = getHeaderValue(headers, 'x-forwarded-host').split(',')[0].trim();
  const host = forwardedHost || getHeaderValue(headers, 'host');
  if (host && parsedOrigin.host.toLowerCase() === host.toLowerCase()) {
    return true;
  }

  const configured = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (configured.includes(parsedOrigin.origin.toLowerCase())) {
    return true;
  }

  return false;
}

function pruneHitBuckets(now: number): void {
  for (const [entryKey, stamps] of enquiryHits) {
    const fresh = stamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
    if (fresh.length === 0) enquiryHits.delete(entryKey);
    else enquiryHits.set(entryKey, fresh);
  }
  while (enquiryHits.size >= MAX_TRACKED_KEYS) {
    const oldestKey = enquiryHits.keys().next().value;
    if (oldestKey === undefined) break;
    enquiryHits.delete(oldestKey);
  }
}

function pruneFingerprints(now: number): void {
  for (const [entryKey, ts] of recentFingerprints) {
    if (now - ts >= DUPLICATE_WINDOW_MS) recentFingerprints.delete(entryKey);
  }
  while (recentFingerprints.size >= MAX_TRACKED_KEYS) {
    const oldestKey = recentFingerprints.keys().next().value;
    if (oldestKey === undefined) break;
    recentFingerprints.delete(oldestKey);
  }
}

/**
 * Zero-dependency in-process sliding-window rate limiter with SHA-256 hashed IP keys,
 * bounded memory usage, and a per-instance global burst cap.
 *
 * Note: On multi-instance serverless platforms, this enforces limits per warm instance.
 * Combine with Vercel Firewall rate-limiting rules for edge-wide enforcement without Redis.
 */
export function checkRateLimit(clientIdentifier: string): RateLimitResult {
  const now = Date.now();
  const key = hashRateLimitKey('rl', clientIdentifier);

  if (enquiryHits.size >= MAX_TRACKED_KEYS && !enquiryHits.has(key)) {
    pruneHitBuckets(now);
  }

  const recent = (enquiryHits.get(key) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    enquiryHits.set(key, recent);
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    return { limited: true, retryAfterSec };
  }

  globalHits = globalHits.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (globalHits.length >= GLOBAL_RATE_LIMIT_MAX_REQUESTS) {
    const oldestGlobal = globalHits[0];
    const retryAfterSec = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldestGlobal)) / 1000)
    );
    return { limited: true, retryAfterSec };
  }

  recent.push(now);
  enquiryHits.set(key, recent);
  globalHits.push(now);
  return { limited: false, retryAfterSec: 0 };
}

export function isDuplicateSubmission(fingerprint: string): boolean {
  const now = Date.now();
  const key = hashRateLimitKey('dup', fingerprint);
  if (recentFingerprints.size >= MAX_TRACKED_KEYS) {
    pruneFingerprints(now);
  }
  const lastSeen = recentFingerprints.get(key);
  return typeof lastSeen === 'number' && now - lastSeen < DUPLICATE_WINDOW_MS;
}

export function recordSubmission(fingerprint: string): void {
  const now = Date.now();
  const key = hashRateLimitKey('dup', fingerprint);
  if (recentFingerprints.size >= MAX_TRACKED_KEYS && !recentFingerprints.has(key)) {
    pruneFingerprints(now);
  }
  recentFingerprints.set(key, now);
}

export function isValidAppsScriptUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      parsed.pathname.startsWith('/macros/s/')
    );
  } catch {
    return false;
  }
}

export type WebhookConfigResult =
  | { ok: true; url: string; secret: string }
  | { ok: false; error: string };

export function getWebhookConfig(): WebhookConfigResult {
  const envWebhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '')
    .trim()
    .replace(/^["']|["']$/g, '');

  if (!envWebhookUrl) {
    console.error('GOOGLE_SHEETS_WEBHOOK_URL is not configured.');
    return {
      ok: false,
      error:
        'Enquiry service is temporarily unavailable. Please try again later or contact us on WhatsApp.',
    };
  }

  if (!isValidAppsScriptUrl(envWebhookUrl)) {
    console.error('GOOGLE_SHEETS_WEBHOOK_URL is invalid.');
    return {
      ok: false,
      error:
        'Enquiry service is temporarily unavailable. Please try again later or contact us on WhatsApp.',
    };
  }

  const secret = (process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || '').trim();
  return { ok: true, url: envWebhookUrl, secret };
}
