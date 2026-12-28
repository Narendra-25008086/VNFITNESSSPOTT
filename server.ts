import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  checkRateLimit,
  getTrustedVercelClientIp,
  getWebhookConfig,
  isAllowedOrigin,
  isDuplicateSubmission,
  isValidAppsScriptUrl,
  recordSubmission,
} from './api/_security.ts';
import {
  buildEnquiryFingerprint,
  ENQUIRY_LIMITS,
  escapeSheetCell,
  validateEnquiryPayload,
} from './src/lib/enquiryValidation.ts';

const envResult = dotenv.config();
if (
  envResult.parsed?.GOOGLE_SHEETS_WEBHOOK_URL &&
  !isValidAppsScriptUrl((process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim().replace(/^["']|["']$/g, '')) &&
  isValidAppsScriptUrl(envResult.parsed.GOOGLE_SHEETS_WEBHOOK_URL.trim().replace(/^["']|["']$/g, ''))
) {
  console.warn(
    'Runtime GOOGLE_SHEETS_WEBHOOK_URL is not an Apps Script /exec URL; using valid URL from .env.'
  );
  process.env.GOOGLE_SHEETS_WEBHOOK_URL = envResult.parsed.GOOGLE_SHEETS_WEBHOOK_URL.trim();
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const isProduction = process.env.NODE_ENV === 'production';

const PRODUCTION_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://vitals.vercel-insights.com",
].join('; ');

const BLOCKED_EXACT_PATHS = new Set([
  '/server.ts',
  '/server.js',
  '/vite.config.ts',
  '/vite.config.js',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/bun.lockb',
  '/vercel.json',
  '/tsconfig.json',
  '/firebase-applet-config.json',
  '/metadata.json',
  '/firestore.rules',
  '/firebase-blueprint.json',
]);

function isBlockedPrivatePath(rawUrlPath: string): boolean {
  let decoded = rawUrlPath;
  try {
    decoded = decodeURIComponent(rawUrlPath);
  } catch {
    return true;
  }
  const normalized = decoded.replace(/\\/g, '/').toLowerCase().split('?')[0];

  if (normalized.includes('..')) return true;
  if (normalized.endsWith('.map')) return true;
  if (normalized.includes('/.env') || normalized === '/.env') return true;
  if (normalized.includes('/.git/') || normalized === '/.git') return true;
  if (normalized.startsWith('/api/') && normalized !== '/api/enquiry') return true;
  if (BLOCKED_EXACT_PATHS.has(normalized)) return true;

  return false;
}

async function startServer() {
  const app = express();
  // Default to false so spoofed X-Forwarded-For headers cannot bypass rate limits on direct local dev.
  // Set TRUST_PROXY=true when running behind a single trusted reverse proxy (e.g. Cloud Run / Render).
  app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    const isPdf = req.path.toLowerCase().endsWith('.pdf');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    if (isPdf) {
      res.setHeader('Content-Disposition', 'inline');
    }
    if (isProduction) {
      if (isPdf) {
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'self'; object-src 'self'; frame-ancestors 'self'"
        );
        res.setHeader('X-Frame-Options', 'SAMEORIGIN');
      } else {
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('Content-Security-Policy', PRODUCTION_CSP);
      }
      res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    }
    next();
  });

  // Block backend source files, source maps, env files, and configuration files BEFORE Vite dev middleware.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (isBlockedPrivatePath(req.path) || isBlockedPrivatePath(req.originalUrl)) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(404).json({ ok: false, error: 'Not found.' });
      return;
    }
    next();
  });

  app.use(
    '/api',
    express.json({ limit: ENQUIRY_LIMITS.maxBodyBytes, strict: false }),
    (err: unknown, _req: Request, res: Response, next: NextFunction) => {
      if (!err || typeof err !== 'object') {
        next();
        return;
      }
      const typedErr = err as { type?: string; status?: number };
      res.setHeader('Cache-Control', 'no-store');
      if (typedErr.type === 'entity.too.large' || typedErr.status === 413) {
        res.status(413).json({
          ok: false,
          error: 'Request payload is too large. Please shorten your submission and try again.',
        });
        return;
      }
      if (typedErr.type === 'entity.parse.failed' || err instanceof SyntaxError) {
        res.status(400).json({
          ok: false,
          error: 'Malformed JSON request body.',
        });
        return;
      }
      res.status(400).json({
        ok: false,
        error: 'Invalid request payload.',
      });
    }
  );

  app.post('/api/enquiry', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');

    if (!isAllowedOrigin(req.headers)) {
      res.status(403).json({
        ok: false,
        error: 'Cross-origin request rejected.',
      });
      return;
    }

    const clientIp = getTrustedVercelClientIp(req.headers, req.socket.remoteAddress || req.ip);
    const rate = checkRateLimit(clientIp);
    if (rate.limited) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        ok: false,
        error: 'Too many enquiries submitted recently. Please wait a few minutes and try again.',
      });
      return;
    }

    if (!req.is('application/json')) {
      res.status(415).json({
        ok: false,
        error: 'Unsupported Content-Type. Please send application/json.',
      });
      return;
    }

    const validation = validateEnquiryPayload(req.body);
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
  });

  app.all('/api/enquiry', (_req: Request, res: Response) => {
    res.setHeader('Allow', 'POST');
    res.setHeader('Cache-Control', 'no-store');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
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

  app.listen(PORT, HOST, () => {
    console.log(`VN Fitness Spott server running on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
