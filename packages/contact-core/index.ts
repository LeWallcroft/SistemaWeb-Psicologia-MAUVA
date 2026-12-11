export type ServiceId = 'consultoria-nom-035' | 'talleres-desarrollo-equipos';

export type Submission = {
  service: ServiceId;
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  privacyAccepted: true;
  website: string;
  submissionId: string;
  turnstileToken: string;
};

export type ContactConfig = {
  CONTACT_MODE?: 'disabled' | 'mock' | 'live';
  ENVIRONMENT?: 'local' | 'production';
  CONTACT_TO?: string;
  RESEND_FROM?: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET?: string;
  TURNSTILE_HOSTNAME?: string;
};

export type ContactOptions = {
  fetcher?: typeof fetch;
  expectedOrigin?: string;
  allowMock?: boolean;
  limit?: (request: Request) => Promise<boolean>;
  clientAddress?: (request: Request) => string | null;
  ledger?: ReturnType<typeof createSubmissionLedger>;
};

export const SERVICE_NAMES: Record<ServiceId, string> = {
  'consultoria-nom-035': 'Consultoría NOM-035',
  'talleres-desarrollo-equipos': 'Talleres de bienestar y desarrollo de equipos',
};
export const MAX_BODY_BYTES = 8_192;
const emailPattern = /^[^\s@<>(),;:\\"[\]]+@[^\s@<>(),;:\\"[\]]+\.[^\s@<>(),;:\\"[\]]+$/u;

export function jsonResponse(status: number, body: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store, max-age=0',
      'x-content-type-options': 'nosniff',
    },
  });
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validateSubmission(value: unknown): Submission | null {
  if (!isObject(value)) return null;
  const allowedKeys = ['service', 'name', 'company', 'email', 'phone', 'message', 'privacyAccepted', 'website', 'submissionId', 'turnstileToken'];
  if (Object.keys(value).some((key) => !allowedKeys.includes(key))) return null;
  const service = value.service;
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const company = typeof value.company === 'string' ? value.company.trim() : '';
  const email = typeof value.email === 'string' ? value.email.trim().toLowerCase() : '';
  const phone = typeof value.phone === 'string' ? value.phone.trim() : '';
  const message = typeof value.message === 'string' ? value.message.trim() : '';
  const website = typeof value.website === 'string' ? value.website.trim() : '';
  const submissionId = typeof value.submissionId === 'string' ? value.submissionId : '';
  const turnstileToken = typeof value.turnstileToken === 'string' ? value.turnstileToken : '';
  if (typeof service !== 'string' || !Object.hasOwn(SERVICE_NAMES, service)) return null;
  if (name.length < 2 || name.length > 100 || company.length < 2 || company.length > 120) return null;
  if (email.length > 254 || !emailPattern.test(email)) return null;
  if (phone.length > 32 || message.length > 500 || turnstileToken.length > 2_048) return null;
  if (value.privacyAccepted !== true) return null;
  if (website) return { service: service as ServiceId, name, company, email, phone, message, privacyAccepted: true, website, submissionId, turnstileToken };
  if (!/^[a-zA-Z0-9_-]{16,100}$/.test(submissionId)) return null;
  if (/[\r\n\u0000-\u001f]/.test(name + company + email + phone + message)) return null;
  return { service: service as ServiceId, name, company, email, phone, message, privacyAccepted: true, website, submissionId, turnstileToken };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
}

export function createSubmissionLedger() {
  const entries = new Map<string, number>();
  return {
    remember(key: string): boolean {
      const now = Date.now();
      for (const [id, expires] of entries) if (expires <= now) entries.delete(id);
      if (entries.has(key)) return false;
      entries.set(key, now + 24 * 60 * 60 * 1_000);
      while (entries.size > 2_000) entries.delete(entries.keys().next().value!);
      return true;
    },
    forget(key: string) { entries.delete(key); },
  };
}

async function readBoundedBody(request: Request): Promise<Uint8Array | null> {
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) { await reader.cancel(); return null; }
      parts.push(value);
    }
  } catch { return null; }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) { body.set(part, offset); offset += part.byteLength; }
  return body;
}

async function verifyTurnstile(token: string, config: ContactConfig, fetcher: typeof fetch): Promise<boolean> {
  if (!config.TURNSTILE_SECRET || !config.TURNSTILE_HOSTNAME || !token) return false;
  try {
    const result = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: config.TURNSTILE_SECRET, response: token }),
      redirect: 'error', signal: AbortSignal.timeout(5_000),
    });
    if (!result.ok) return false;
    const data = await result.json() as { success?: boolean; hostname?: string; action?: string };
    return data.success === true && data.hostname === config.TURNSTILE_HOSTNAME && data.action === 'enterprise_contact';
  } catch { return false; }
}

async function sendEmail(submission: Submission, config: ContactConfig, fetcher: typeof fetch): Promise<boolean> {
  if (!config.RESEND_API_KEY || !config.CONTACT_TO || !config.RESEND_FROM) return false;
  if (!emailPattern.test(config.CONTACT_TO) || !emailPattern.test(config.RESEND_FROM.replace(/^.*<([^>]+)>.*$/, '$1'))) return false;
  const safe = {
    service: escapeHtml(SERVICE_NAMES[submission.service]), name: escapeHtml(submission.name),
    company: escapeHtml(submission.company), email: escapeHtml(submission.email),
    phone: escapeHtml(submission.phone || 'No proporcionado'), message: escapeHtml(submission.message || 'Sin información adicional.'),
  };
  const text = [
    `Servicio: ${SERVICE_NAMES[submission.service]}`, `Nombre: ${submission.name}`, `Empresa: ${submission.company}`,
    `Correo: ${submission.email}`, `Teléfono: ${submission.phone || 'No proporcionado'}`,
    `Información: ${submission.message || 'Sin información adicional.'}`,
  ].join('\n');
  try {
    const result = await fetcher('https://api.resend.com/emails', {
      method: 'POST', headers: { authorization: `Bearer ${config.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': `mauva-business-${submission.submissionId}` },
      body: JSON.stringify({ from: config.RESEND_FROM, to: [config.CONTACT_TO], reply_to: submission.email, subject: `Consulta empresarial: ${SERVICE_NAMES[submission.service]}`, text,
        html: `<h1>Nueva consulta empresarial</h1><dl><dt>Servicio</dt><dd>${safe.service}</dd><dt>Nombre</dt><dd>${safe.name}</dd><dt>Empresa</dt><dd>${safe.company}</dd><dt>Correo</dt><dd>${safe.email}</dd><dt>Teléfono</dt><dd>${safe.phone}</dd><dt>Información</dt><dd>${safe.message}</dd></dl>` }),
      redirect: 'error', signal: AbortSignal.timeout(8_000),
    });
    return result.ok;
  } catch { return false; }
}

export function createContactHandler(config: ContactConfig, options: ContactOptions = {}) {
  const ledger = options.ledger ?? createSubmissionLedger();
  const fetcher = options.fetcher ?? fetch;
  return async function handleContact(request: Request): Promise<Response> {
    if (config.CONTACT_MODE === 'disabled' || !config.CONTACT_MODE) return jsonResponse(503, { status: 'unavailable' });
    if (request.method !== 'POST') return jsonResponse(405, { status: 'method_not_allowed' });
    const origin = request.headers.get('origin');
    const actualOrigin = options.expectedOrigin ?? new URL(request.url).origin;
    if (!origin || origin !== actualOrigin) return jsonResponse(403, { status: 'origin_rejected' });
    if (config.CONTACT_MODE === 'mock') {
      const hostname = new URL(request.url).hostname;
      if (!options.allowMock || config.ENVIRONMENT !== 'local' || !['localhost', '127.0.0.1', '::1'].includes(hostname)) return jsonResponse(503, { status: 'unavailable' });
    }
    if (config.CONTACT_MODE === 'live') {
      const address = options.clientAddress?.(request) ?? request.headers.get('cf-connecting-ip');
      if (!address || !options.limit) return jsonResponse(503, { status: 'unavailable' });
      try { if (!(await options.limit(request))) return jsonResponse(429, { status: 'rate_limited' }); }
      catch { return jsonResponse(503, { status: 'unavailable' }); }
    }
    const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
    if (contentType !== 'application/json') return jsonResponse(415, { status: 'unsupported_media_type' });
    if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return jsonResponse(413, { status: 'request_too_large' });
    const bytes = await readBoundedBody(request);
    if (!bytes) return jsonResponse(413, { status: 'request_too_large' });
    let value: unknown;
    try { value = JSON.parse(new TextDecoder().decode(bytes)); } catch { return jsonResponse(400, { status: 'invalid_request' }); }
    const submission = validateSubmission(value);
    if (!submission) return jsonResponse(400, { status: 'invalid_request' });
    if (submission.website) return jsonResponse(202, { status: 'accepted', mode: config.CONTACT_MODE === 'mock' ? 'local-mock' : 'received' });
    if (config.CONTACT_MODE === 'mock') {
      if (!submission.email.endsWith('@example.test')) return jsonResponse(503, { status: 'unavailable' });
      if (!ledger.remember(`mock:${submission.submissionId}`)) return jsonResponse(409, { status: 'duplicate_submission' });
      return jsonResponse(202, { status: 'accepted', mode: 'local-mock' });
    }
    if (config.CONTACT_MODE !== 'live') return jsonResponse(503, { status: 'unavailable' });
    const key = `live:${submission.submissionId}`;
    if (!ledger.remember(key)) return jsonResponse(409, { status: 'duplicate_submission' });
    if (!(await verifyTurnstile(submission.turnstileToken, config, fetcher))) { ledger.forget(key); return jsonResponse(400, { status: 'spam_check_failed' }); }
    if (!(await sendEmail(submission, config, fetcher))) { ledger.forget(key); return jsonResponse(502, { status: 'delivery_failed' }); }
    return jsonResponse(202, { status: 'accepted', mode: 'provider-accepted' });
  };
}
