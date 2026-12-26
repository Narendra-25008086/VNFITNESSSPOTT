import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface EnquiryPayload {
  name: string;
  phone: string;
  interest: string;
  goal: string;
  preferredTime: string;
  selectedPlan?: string | null;
  createdAt?: string;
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

function sanitizeField(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

const PHONE_FORMAT_RE = /^[+\d\s\-()]{10,20}$/;

function escapeSheetCell(value: string): string {
  if (!value) return value;
  const first = value[0];
  if (first === '=' || first === '+' || first === '-' || first === '@' || first === '\t' || first === '\r') {
    return `'${value}`;
  }
  return value;
}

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

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const enquiryHits = new Map<string, number[]>();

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

const DEFAULT_SHEETS_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbwXQV3WTLKQPHztJn8XrKSp1om2arUFKWDKR0lL_lcLaXjHzSEncyReFninE4ZHodJXKA/exec';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(express.json({ limit: '32kb' }));

  app.post('/api/enquiry', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many enquiries submitted recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = (req.body ?? {}) as Partial<EnquiryPayload>;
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

    if (envWebhookUrl && !isValidAppsScriptUrl(envWebhookUrl)) {
      console.warn(
        'Ignoring invalid GOOGLE_SHEETS_WEBHOOK_URL env value; using verified default webhook URL.'
      );
    }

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
        console.error('Google Sheets webhook rejected request:', upstream.status, contentType);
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
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VN Fitness Spott server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
