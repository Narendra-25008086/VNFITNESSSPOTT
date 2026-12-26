interface EnquiryPayload {
  name?: unknown;
  phone?: unknown;
  interest?: unknown;
  goal?: unknown;
  preferredTime?: unknown;
  selectedPlan?: unknown;
}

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

const PHONE_FORMAT_RE = /^[+\d\s\-()]{10,20}$/;

const ALLOWED_INTERESTS = new Set([
  'Weight Training',
  'Cardio',
  'Personal Training',
  'Diet Plan',
  'Affordable Supplements',
]);

const ALLOWED_GOALS = new Set(['Weight Loss', 'Muscle Gain', 'General Fitness']);

const ALLOWED_TIMES = new Set([
  'Morning (5:00–10:30 AM Mon–Sat · Sun 6:00–10:00 AM)',
  'Ladies Only (11:00 AM–3:30 PM)',
  'Evening (4:00–10:00 PM · Mon–Sat)',
]);

const DEFAULT_SHEETS_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbwXQV3WTLKQPHztJn8XrKSp1om2arUFKWDKR0lL_lcLaXjHzSEncyReFninE4ZHodJXKA/exec';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const enquiryHits = new Map<string, number[]>();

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

function sanitizeField(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function escapeSheetCell(value: string): string {
  if (!value) return value;
  const first = value[0];
  if (
    first === '=' ||
    first === '+' ||
    first === '-' ||
    first === '@' ||
    first === '\t' ||
    first === '\r'
  ) {
    return `'${value}`;
  }
  return value;
}

function getClientIp(req: VercelLikeRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (enquiryHits.size > 2000) {
    for (const [key, stamps] of enquiryHits) {
      const fresh = stamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) {
        enquiryHits.delete(key);
      } else {
        enquiryHits.set(key, fresh);
      }
    }
  }
  const recent = (enquiryHits.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    enquiryHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  enquiryHits.set(ip, recent);
  return false;
}

function parseBody(raw: unknown): EnquiryPayload | null {
  if (typeof raw === 'string') {
    if (raw.length > 32768) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as EnquiryPayload) : {};
    } catch {
      return null;
    }
  }
  if (raw && typeof raw === 'object') {
    const serialized = JSON.stringify(raw);
    if (serialized.length > 32768) return null;
    return raw as EnquiryPayload;
  }
  return {};
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      ok: false,
      error: 'Too many enquiries submitted recently. Please wait a few minutes and try again.',
    });
    return;
  }

  const body = parseBody(req.body);
  if (!body) {
    res.status(400).json({ ok: false, error: 'Invalid request payload.' });
    return;
  }

  const name = sanitizeField(body.name, 120);
  const phone = sanitizeField(body.phone, 20);
  const interest = sanitizeField(body.interest, 80);
  const goal = sanitizeField(body.goal, 80);
  const preferredTime = sanitizeField(body.preferredTime, 120);
  const selectedPlan = sanitizeField(body.selectedPlan ?? '', 120);
  const createdAt = new Date().toISOString();

  if (name.length < 2) {
    res.status(400).json({ ok: false, error: 'Please enter your full name.' });
    return;
  }
  const phoneDigits = phone.replace(/\D/g, '');
  if (!PHONE_FORMAT_RE.test(phone) || phoneDigits.length < 10 || phoneDigits.length > 15) {
    res.status(400).json({ ok: false, error: 'Please enter a valid 10-digit phone number.' });
    return;
  }
  if (!ALLOWED_INTERESTS.has(interest)) {
    res.status(400).json({ ok: false, error: 'Please select a valid interest.' });
    return;
  }
  if (!ALLOWED_GOALS.has(goal)) {
    res.status(400).json({ ok: false, error: 'Please select a valid goal.' });
    return;
  }
  if (!ALLOWED_TIMES.has(preferredTime)) {
    res.status(400).json({ ok: false, error: 'Please select a valid preferred time.' });
    return;
  }

  const envWebhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  const webhookUrl = isValidAppsScriptUrl(envWebhookUrl)
    ? envWebhookUrl
    : DEFAULT_SHEETS_WEBHOOK_URL;

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        submittedAt: createdAt,
        name: escapeSheetCell(name),
        phone: escapeSheetCell(phone),
        interest: escapeSheetCell(interest),
        goal: escapeSheetCell(goal),
        preferredTime: escapeSheetCell(preferredTime),
        selectedPlan: escapeSheetCell(selectedPlan || '—'),
      }),
    });

    const contentType = upstream.headers.get('content-type') || '';
    if (!upstream.ok || contentType.includes('text/html')) {
      res.status(502).json({
        ok: false,
        sheetSaved: false,
        error: 'Could not save enquiry to Google Sheet right now.',
      });
      return;
    }

    res.status(200).json({ ok: true, sheetSaved: true, configured: true });
  } catch {
    res.status(502).json({
      ok: false,
      sheetSaved: false,
      error: 'Could not reach Google Sheet right now.',
    });
  }
}
