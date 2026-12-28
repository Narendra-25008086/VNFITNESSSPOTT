import {
  checkRateLimit,
  getTrustedVercelClientIp,
  getWebhookConfig,
  isAllowedOrigin,
  isDuplicateSubmission,
  recordSubmission,
} from './_security.ts';
import {
  buildEnquiryFingerprint,
  ENQUIRY_LIMITS,
  escapeSheetCell,
  validateEnquiryPayload,
} from '../src/lib/enquiryValidation.ts';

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

function isJsonContentType(headers: VercelLikeRequest['headers']): boolean {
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

  const parsed = parseBody(req.body);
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
}
