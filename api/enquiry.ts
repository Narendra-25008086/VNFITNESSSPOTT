import crypto from 'node:crypto';

interface VercelLikeRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface VercelLikeResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelLikeResponse;
  json: (data: unknown) => void;
}

type HeaderBag = Record<string, string | string[] | undefined>;

// ---------------------------------------------------------------------------
// Security, Rate-Limiting & Configuration (self-contained for Vercel ESM)
// Zero relative imports so Vercel Node.js runtime cannot hit ERR_MODULE_NOT_FOUND
// ---------------------------------------------------------------------------

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const GLOBAL_RATE_LIMIT_MAX_REQUESTS = 60;
const DUPLICATE_WINDOW_MS = 2 * 60 * 1000;
const MAX_TRACKED_KEYS = 2000;

const enquiryHits = new Map<string, number[]>();
const recentFingerprints = new Map<string, number>();
let globalHits: number[] = [];

function getHeaderValue(headers: HeaderBag, name: string): string {
  const raw = headers[name.toLowerCase()] ?? headers[name];
  if (Array.isArray(raw)) return typeof raw[0] === 'string' ? raw[0].trim() : '';
  return typeof raw === 'string' ? raw.trim() : '';
}

function isValidIpAddress(value: string): boolean {
  if (!value || value.length > 45) return false;
  const ipv4Match = value.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    return ipv4Match.slice(1).every((oct) => {
      const n = Number(oct);
      return Number.isInteger(n) && n >= 0 && n <= 255;
    });
  }
  if (value.includes(':') && /^[0-9a-fA-F:]+$/.test(value)) {
    return value.split('::').length <= 2;
  }
  return false;
}

function getTrustedVercelClientIp(headers: HeaderBag, remoteAddress?: string): string {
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

function hashRateLimitKey(prefix: string, raw: string): string {
  const digest = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 32);
  return `vnf:${prefix}:${digest}`;
}

function isAllowedOrigin(headers: HeaderBag): boolean {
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

  return configured.includes(parsedOrigin.origin.toLowerCase());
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

function checkRateLimit(clientIdentifier: string): { limited: boolean; retryAfterSec: number } {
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

function isDuplicateSubmission(fingerprint: string): boolean {
  const now = Date.now();
  const key = hashRateLimitKey('dup', fingerprint);
  if (recentFingerprints.size >= MAX_TRACKED_KEYS) {
    pruneFingerprints(now);
  }
  const lastSeen = recentFingerprints.get(key);
  return typeof lastSeen === 'number' && now - lastSeen < DUPLICATE_WINDOW_MS;
}

function recordSubmission(fingerprint: string): void {
  const now = Date.now();
  const key = hashRateLimitKey('dup', fingerprint);
  if (recentFingerprints.size >= MAX_TRACKED_KEYS && !recentFingerprints.has(key)) {
    pruneFingerprints(now);
  }
  recentFingerprints.set(key, now);
}

function isValidAppsScriptUrl(value: string): boolean {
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

function getWebhookConfig():
  | { ok: true; url: string; secret: string }
  | { ok: false; error: string } {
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

// ---------------------------------------------------------------------------
// Input Validation & Formula-Injection Escaping
// Mirrors src/lib/enquiryValidation.ts exactly.
// ---------------------------------------------------------------------------

const ENQUIRY_LIMITS = {
  maxBodyBytes: 16 * 1024,
  nameMin: 2,
  nameMax: 80,
  phoneMinDigits: 10,
  phoneMaxDigits: 15,
  phoneMaxLength: 20,
} as const;

const ALLOWED_BODY_KEYS = new Set([
  'name',
  'phone',
  'interest',
  'goal',
  'preferredTime',
  'selectedPlan',
]);

const ALLOWED_INTERESTS_SET = new Set([
  'Weight Training',
  'Cardio',
  'Personal Training',
  'Diet Plan',
  'Affordable Supplements',
]);

const ALLOWED_GOALS_SET = new Set([
  'Weight Loss',
  'Muscle Gain',
  'General Fitness',
]);

const ALLOWED_TIMES_SET = new Set([
  'Morning (5:00–10:30 AM Mon–Sat · Sun 6:00–10:00 AM)',
  'Ladies Only (11:00 AM–3:30 PM)',
  'Evening (4:00–10:00 PM · Mon–Sat)',
]);

const ALLOWED_PLANS_SET = new Set([
  'Gym – Monthly (₹1,200)',
  'Gym – Quarterly (₹2,999)',
  'Gym – Half-Yearly (₹5,500)',
  'Gym – Annual (₹8,999)',
  'Gym & Cardio – Monthly (₹1,600)',
  'Gym & Cardio – Quarterly (₹3,999)',
  'Gym & Cardio – Half-Yearly (₹7,000)',
  'Gym & Cardio – Annual (₹11,000)',
  'Ladies Only – Monthly (₹1,400)',
  'Ladies Only – Quarterly (₹3,800)',
  'Ladies Only – Half-Yearly (₹6,200)',
  'Ladies Only – Annual (₹14,000)',
  'Personal Training – Monthly (₹3,000)',
  'Personal Training – Quarterly (₹7,499)',
  'Personal Training – Half-Yearly (₹14,999)',
  'Personal Training – Annual (₹29,999)',
  'New Year Offer · Gym Only · 1 Month (₹1,000)',
  'New Year Offer · Gym Only · 3 Months (₹2,000)',
  'New Year Offer · Gym Only · 6 Months (₹3,500)',
  'New Year Offer · Gym Only · 1 Year (₹4,500)',
  'New Year Offer · Gym + Cardio · 1 Month (₹1,400)',
  'New Year Offer · Gym + Cardio · 3 Months (₹3,000)',
  'New Year Offer · Gym + Cardio · 6 Months (₹4,500)',
  'New Year Offer · Gym + Cardio · 1 Year (₹5,500)',
]);

const PHONE_FORMAT_RE =
  /^(?:(?:\(\+\d{1,4}\)|\+\d{1,4}|\(\d{1,4}\))[\s-]?)?(?:\(\d{1,5}\)[\s-]?)?(?:\d+[\s-]?)*\d+$/;
const CONTROL_OR_INVISIBLE_RE = /[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/;
const REPEATED_SEPARATOR_RE = /[\s-]{2,}/;
const HAS_MULTIPLE_PARENS_RE = /\([^)]*\).*\(/;
const NAME_ALLOWED_RE = /^[\p{L}\p{M}][\p{L}\p{M}\s.'-]*$/u;

const PHONE_ERROR_MESSAGE =
  'Please enter a valid phone number (10–15 digits; optional leading +, spaces, hyphens, or parentheses).';

interface ValidatedEnquiry {
  name: string;
  phone: string;
  interest: string;
  goal: string;
  preferredTime: string;
  selectedPlan: string | null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isValidPhoneNumber(value: string): boolean {
  if (!value || value.length > ENQUIRY_LIMITS.phoneMaxLength) return false;
  if (CONTROL_OR_INVISIBLE_RE.test(value)) return false;
  if (REPEATED_SEPARATOR_RE.test(value)) return false;
  if (HAS_MULTIPLE_PARENS_RE.test(value)) return false;

  const opens = (value.match(/\(/g) ?? []).length;
  const closes = (value.match(/\)/g) ?? []).length;
  if (opens !== closes || opens > 1) return false;

  const plusCount = (value.match(/\+/g) ?? []).length;
  if (plusCount > 1 || (plusCount === 1 && !value.startsWith('+') && !value.startsWith('(+'))) {
    return false;
  }

  if (!PHONE_FORMAT_RE.test(value)) return false;

  const digitCount = value.replace(/\D/g, '').length;
  return (
    digitCount >= ENQUIRY_LIMITS.phoneMinDigits &&
    digitCount <= ENQUIRY_LIMITS.phoneMaxDigits
  );
}

function validateEnquiryPayload(
  raw: unknown
): { ok: true; data: ValidatedEnquiry } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid request payload. Expected a JSON object.' };
  }

  for (const key of Object.keys(raw)) {
    if (!ALLOWED_BODY_KEYS.has(key)) {
      return { ok: false, error: `Unexpected field in request: "${key}".` };
    }
  }

  if (typeof raw.name !== 'string') {
    return { ok: false, error: 'Name is required and must be text.' };
  }
  if (CONTROL_OR_INVISIBLE_RE.test(raw.name)) {
    return { ok: false, error: 'Name contains invalid control characters.' };
  }
  const name = raw.name.trim().replace(/\s{2,}/g, ' ');
  if (name.length < ENQUIRY_LIMITS.nameMin) {
    return {
      ok: false,
      error: `Please enter your full name (at least ${ENQUIRY_LIMITS.nameMin} characters).`,
    };
  }
  if (raw.name.trim().length > ENQUIRY_LIMITS.nameMax || name.length > ENQUIRY_LIMITS.nameMax) {
    return {
      ok: false,
      error: `Name must not exceed ${ENQUIRY_LIMITS.nameMax} characters.`,
    };
  }
  if (!NAME_ALLOWED_RE.test(name)) {
    return {
      ok: false,
      error: 'Please enter a valid name using letters, spaces, dots, hyphens, or apostrophes.',
    };
  }

  if (typeof raw.phone !== 'string') {
    return { ok: false, error: 'Phone number is required and must be text.' };
  }
  if (CONTROL_OR_INVISIBLE_RE.test(raw.phone)) {
    return { ok: false, error: PHONE_ERROR_MESSAGE };
  }
  const phone = raw.phone.trim();
  if (!isValidPhoneNumber(phone)) {
    return { ok: false, error: PHONE_ERROR_MESSAGE };
  }

  if (typeof raw.interest !== 'string' || CONTROL_OR_INVISIBLE_RE.test(raw.interest)) {
    return { ok: false, error: 'Please select a valid interest.' };
  }
  const interest = raw.interest.trim();
  if (!ALLOWED_INTERESTS_SET.has(interest)) {
    return { ok: false, error: 'Please select a valid interest.' };
  }

  if (typeof raw.goal !== 'string' || CONTROL_OR_INVISIBLE_RE.test(raw.goal)) {
    return { ok: false, error: 'Please select a valid goal.' };
  }
  const goal = raw.goal.trim();
  if (!ALLOWED_GOALS_SET.has(goal)) {
    return { ok: false, error: 'Please select a valid goal.' };
  }

  if (typeof raw.preferredTime !== 'string' || CONTROL_OR_INVISIBLE_RE.test(raw.preferredTime)) {
    return { ok: false, error: 'Please select a valid preferred time.' };
  }
  const preferredTime = raw.preferredTime.trim();
  if (!ALLOWED_TIMES_SET.has(preferredTime)) {
    return { ok: false, error: 'Please select a valid preferred time.' };
  }

  let selectedPlan: string | null = null;
  if (raw.selectedPlan !== undefined && raw.selectedPlan !== null) {
    if (typeof raw.selectedPlan !== 'string') {
      return { ok: false, error: 'Selected plan must be text or null.' };
    }
    if (CONTROL_OR_INVISIBLE_RE.test(raw.selectedPlan)) {
      return { ok: false, error: 'Please select a valid membership plan.' };
    }
    const planTrimmed = raw.selectedPlan.trim();
    if (planTrimmed.length > 0) {
      if (!ALLOWED_PLANS_SET.has(planTrimmed)) {
        return { ok: false, error: 'Please select a valid membership plan.' };
      }
      selectedPlan = planTrimmed;
    }
  }

  return {
    ok: true,
    data: { name, phone, interest, goal, preferredTime, selectedPlan },
  };
}

function escapeSheetCell(value: string): string {
  const cleaned = value.replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '');
  if (!cleaned) return '';
  if (/^\s*[=+\-@|\t\r\n]/.test(cleaned)) {
    return `'${cleaned}`;
  }
  return cleaned;
}

function buildEnquiryFingerprint(enquiry: ValidatedEnquiry): string {
  const normalizedPhone = enquiry.phone.replace(/\D/g, '');
  const normalizedName = enquiry.name.toLowerCase();
  return [
    normalizedPhone,
    normalizedName,
    enquiry.interest,
    enquiry.goal,
    enquiry.preferredTime,
    enquiry.selectedPlan ?? '',
  ].join('|');
}

function isJsonContentType(headers: HeaderBag): boolean {
  const raw = headers['content-type'] ?? headers['Content-Type'];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === 'string' && value.toLowerCase().includes('application/json');
}

function parseBody(
  raw: unknown
): { ok: true; value: unknown } | { ok: false; status: number; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: false, status: 400, error: 'Invalid request payload. Expected a JSON object.' };
  }

  if (typeof raw === 'string') {
    if (Buffer.byteLength(raw, 'utf8') > ENQUIRY_LIMITS.maxBodyBytes) {
      return {
        ok: false,
        status: 413,
        error: 'Request payload is too large. Please shorten your submission and try again.',
      };
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      return { ok: true, value: parsed };
    } catch {
      return { ok: false, status: 400, error: 'Malformed JSON request body.' };
    }
  }

  if (typeof raw === 'object') {
    try {
      const serialized = JSON.stringify(raw);
      if (Buffer.byteLength(serialized, 'utf8') > ENQUIRY_LIMITS.maxBodyBytes) {
        return {
          ok: false,
          status: 413,
          error: 'Request payload is too large. Please shorten your submission and try again.',
        };
      }
      return { ok: true, value: raw };
    } catch {
      return { ok: false, status: 400, error: 'Invalid request payload.' };
    }
  }

  return { ok: false, status: 400, error: 'Invalid request payload. Expected a JSON object.' };
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      res.status(405).json({ ok: false, error: 'Method not allowed.' });
      return;
    }

    if (!isAllowedOrigin(req.headers)) {
      res.status(403).json({ ok: false, error: 'Cross-origin request rejected.' });
      return;
    }

    const clientIp = getTrustedVercelClientIp(req.headers, req.socket?.remoteAddress);
    const rate = checkRateLimit(clientIp);
    if (rate.limited) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        ok: false,
        error: 'Too many enquiries submitted recently. Please wait a few minutes and try again.',
      });
      return;
    }

    if (!isJsonContentType(req.headers)) {
      res.status(415).json({
        ok: false,
        error: 'Unsupported Content-Type. Please send application/json.',
      });
      return;
    }

    let rawBody: unknown;
    try {
      rawBody = req.body;
    } catch {
      res.status(400).json({ ok: false, error: 'Malformed JSON request body.' });
      return;
    }

    const parsed = parseBody(rawBody);
    if (!parsed.ok) {
      res.status(parsed.status).json({ ok: false, error: parsed.error });
      return;
    }

    const validation = validateEnquiryPayload(parsed.value);
    if (!validation.ok) {
      res.status(400).json({ ok: false, error: validation.error });
      return;
    }

    const enquiry = validation.data;
    const fingerprint = buildEnquiryFingerprint(enquiry);
    if (isDuplicateSubmission(fingerprint)) {
      res.status(409).json({
        ok: false,
        error:
          'This enquiry was already received just a moment ago. Please wait before submitting again.',
      });
      return;
    }

    const webhookConfig = getWebhookConfig();
    if (!webhookConfig.ok) {
      res.status(503).json({
        ok: false,
        sheetSaved: false,
        configured: false,
        error: webhookConfig.error,
      });
      return;
    }

    const { url: webhookUrl, secret: webhookSecret } = webhookConfig;
    const createdAt = new Date().toISOString();

    const outboundPayload: Record<string, string> = {
      submittedAt: createdAt,
      name: escapeSheetCell(enquiry.name),
      phone: escapeSheetCell(enquiry.phone),
      interest: escapeSheetCell(enquiry.interest),
      goal: escapeSheetCell(enquiry.goal),
      preferredTime: escapeSheetCell(enquiry.preferredTime),
      selectedPlan: escapeSheetCell(enquiry.selectedPlan ?? '—'),
    };
    if (webhookSecret) {
      outboundPayload.secret = webhookSecret;
    }

    try {
      const upstream = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify(outboundPayload),
      });

      const contentType = upstream.headers.get('content-type') || '';
      if (!upstream.ok || contentType.includes('text/html')) {
        console.error('Google Sheets webhook rejected request:', upstream.status);
        res.status(502).json({
          ok: false,
          sheetSaved: false,
          error: 'Could not save enquiry right now. Please try again or contact us on WhatsApp.',
        });
        return;
      }

      recordSubmission(fingerprint);
      res.status(200).json({ ok: true, sheetSaved: true, configured: true });
    } catch {
      console.error('Google Sheets webhook request failed.');
      res.status(502).json({
        ok: false,
        sheetSaved: false,
        error:
          'Could not reach the enquiry service right now. Please try again or contact us on WhatsApp.',
      });
    }
  } catch {
    console.error('Unexpected error handling enquiry request.');
    res.status(500).json({
      ok: false,
      error: 'Something went wrong while submitting your enquiry. Please try again shortly.',
    });
  }
}
