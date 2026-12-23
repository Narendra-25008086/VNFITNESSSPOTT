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
  return value.trim().slice(0, maxLen);
}

const DEFAULT_SHEETS_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbwXQV3WTLKQPHztJn8XrKSp1om2arUFKWDKR0lL_lcLaXjHzSEncyReFninE4ZHodJXKA/exec';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.post('/api/enquiry', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Partial<EnquiryPayload>;
    const name = sanitizeField(body.name, 120);
    const phone = sanitizeField(body.phone, 32);
    const interest = sanitizeField(body.interest, 80);
    const goal = sanitizeField(body.goal, 80);
    const preferredTime = sanitizeField(body.preferredTime, 120);
    const selectedPlan = sanitizeField(body.selectedPlan ?? '', 120);
    const createdAt = sanitizeField(body.createdAt ?? '', 64) || new Date().toISOString();

    if (name.length < 2) {
      res.status(400).json({ ok: false, error: 'Please enter your full name.' });
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      res.status(400).json({ ok: false, error: 'Please enter a valid 10-digit phone number.' });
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
        body: JSON.stringify({
          submittedAt: createdAt,
          name,
          phone,
          interest,
          goal,
          preferredTime,
          selectedPlan: selectedPlan || '—',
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
