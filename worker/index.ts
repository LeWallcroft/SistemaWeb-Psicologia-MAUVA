interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  CONTACT_MODE?: 'disabled' | 'mock' | 'live';
  ENVIRONMENT?: 'local' | 'production';
  CONTACT_TO?: string;
  RESEND_FROM?: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET?: string;
  TURNSTILE_HOSTNAME?: string;
  CONTACT_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

type ServiceId = 'consultoria-nom-035' | 'talleres-desarrollo-equipos';
type Submission = {
  service: ServiceId;
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  privacyAccepted: boolean;
  website: string;
  submissionId: string;
  turnstileToken: string;
};

const serviceNames: Record<ServiceId, string> = {
  'consultoria-nom-035': 'Consultoría NOM-035',
  'talleres-desarrollo-equipos': 'Talleres de bienestar y desarrollo de equipos',
};
const maxBodyBytes = 8_192;
const emailPattern = /^[^\s@<>(),;:\\"[\]]+@[^\s@<>(),;:\\"[\]]+\.[^\s@<>(),;:\\"[\]]+$/u;
const duplicateIds = new Map<string, number>();

function response(status: number, body: Record<string, string>): Response {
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

function validateSubmission(value: unknown): Submission | null {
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

  if (typeof service !== 'string' || !Object.hasOwn(serviceNames, service)) return null;
  if (name.length < 2 || name.length > 100 || company.length < 2 || company.length > 120) return null;
  if (email.length > 254 || !emailPattern.test(email)) return null;
  if (phone.length > 32 || message.length > 500) return null;
  if (typeof value.privacyAccepted !== 'boolean' || !value.privacyAccepted) return null;
  if (website.length > 0) return { service: service as ServiceId, name, company, email, phone, message, privacyAccepted: true, website, submissionId, turnstileToken };
  if (!/^[a-zA-Z0-9_-]{16,100}$/.test(submissionId)) return null;
  if (/[\r\n\u0000-\u001f]/.test(name + company + email + phone + message)) return null;

  return { service: service as ServiceId, name, company, email, phone, message, privacyAccepted: true, website, submissionId, turnstileToken };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
}

function rememberSubmission(key: string): boolean {
  const now = Date.now();
  for (const [id, expires] of duplicateIds) if (expires <= now) duplicateIds.delete(id);
  if (duplicateIds.has(key)) return false;
  duplicateIds.set(key, now + 24 * 60 * 60 * 1000);
  while (duplicateIds.size > 2_000) duplicateIds.delete(duplicateIds.keys().next().value!);
  return true;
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
      if (total > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      parts.push(value);
    }
  } catch {
    return null;
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    body.set(part, offset);
    offset += part.byteLength;
  }
  return body;
}

async function verifyTurnstile(token: string, env: Env, fetcher: typeof fetch): Promise<boolean> {
  if (!env.TURNSTILE_SECRET || !env.TURNSTILE_HOSTNAME || !token) return false;
  try {
    const result = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }),
      redirect: 'error',
      signal: AbortSignal.timeout(5_000),
    });
    if (!result.ok) return false;
    const data = await result.json() as { success?: boolean; hostname?: string; action?: string };
    return data.success === true && data.hostname === env.TURNSTILE_HOSTNAME && data.action === 'enterprise_contact';
  } catch {
    return false;
  }
}

async function sendEmail(submission: Submission, env: Env, fetcher: typeof fetch): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.RESEND_FROM) return false;
  if (!emailPattern.test(env.CONTACT_TO) || !emailPattern.test(env.RESEND_FROM.replace(/^.*<([^>]+)>.*$/, '$1'))) return false;
  const safe = {
    service: escapeHtml(serviceNames[submission.service]),
    name: escapeHtml(submission.name),
    company: escapeHtml(submission.company),
    email: escapeHtml(submission.email),
    phone: escapeHtml(submission.phone || 'No proporcionado'),
    message: escapeHtml(submission.message || 'Sin información adicional.'),
  };
  const text = [
    `Servicio: ${serviceNames[submission.service]}`,
    `Nombre: ${submission.name}`,
    `Empresa: ${submission.company}`,
    `Correo: ${submission.email}`,
    `Teléfono: ${submission.phone || 'No proporcionado'}`,
    `Información: ${submission.message || 'Sin información adicional.'}`,
  ].join('\n');
  try {
    const result = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
        'idempotency-key': `mauva-business-${submission.submissionId}`,
      },
      body: JSON.stringify({
        from: env.RESEND_FROM,
        to: [env.CONTACT_TO],
        reply_to: submission.email,
        subject: `Consulta empresarial: ${serviceNames[submission.service]}`,
        text,
        html: `<h1>Nueva consulta empresarial</h1><dl><dt>Servicio</dt><dd>${safe.service}</dd><dt>Nombre</dt><dd>${safe.name}</dd><dt>Empresa</dt><dd>${safe.company}</dd><dt>Correo</dt><dd>${safe.email}</dd><dt>Teléfono</dt><dd>${safe.phone}</dd><dt>Información</dt><dd>${safe.message}</dd></dl>`,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(8_000),
    });
    return result.ok;
  } catch {
    return false;
  }
}

async function handleContact(request: Request, env: Env, fetcher: typeof fetch): Promise<Response> {
  if (env.CONTACT_MODE === 'disabled' || !env.CONTACT_MODE) return response(503, { status: 'unavailable' });
  if (request.method !== 'POST') return response(405, { status: 'method_not_allowed' });
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) return response(403, { status: 'origin_rejected' });
  if (env.CONTACT_MODE === 'mock') {
    const hostname = new URL(request.url).hostname;
    if (env.ENVIRONMENT !== 'local' || !['localhost', '127.0.0.1', '::1'].includes(hostname)) return response(503, { status: 'unavailable' });
  }
  let clientAddress: string | null = null;
  if (env.CONTACT_MODE === 'live') {
    clientAddress = request.headers.get('cf-connecting-ip');
    if (!clientAddress || !env.CONTACT_LIMITER) return response(503, { status: 'unavailable' });
    try {
      const limit = await env.CONTACT_LIMITER.limit({ key: clientAddress });
      if (!limit.success) return response(429, { status: 'rate_limited' });
    } catch {
      return response(503, { status: 'unavailable' });
    }
  }
  const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') return response(415, { status: 'unsupported_media_type' });
  const declaredSize = Number(request.headers.get('content-length') ?? 0);
  if (declaredSize > maxBodyBytes) return response(413, { status: 'request_too_large' });
  const bytes = await readBoundedBody(request);
  if (!bytes) return response(413, { status: 'request_too_large' });

  let value: unknown;
  try { value = JSON.parse(new TextDecoder().decode(bytes)); } catch { return response(400, { status: 'invalid_request' }); }
  const submission = validateSubmission(value);
  if (!submission) return response(400, { status: 'invalid_request' });
  if (submission.website) return response(202, { status: 'accepted', mode: env.CONTACT_MODE === 'mock' ? 'local-mock' : 'received' });

  if (env.CONTACT_MODE === 'mock') {
    if (!submission.email.endsWith('@example.test')) {
      return response(503, { status: 'unavailable' });
    }
    if (!rememberSubmission(`mock:${submission.submissionId}`)) return response(409, { status: 'duplicate_submission' });
    return response(202, { status: 'accepted', mode: 'local-mock' });
  }

  if (env.CONTACT_MODE !== 'live') return response(503, { status: 'unavailable' });
  const idempotencyKey = `live:${submission.submissionId}`;
  if (!rememberSubmission(idempotencyKey)) return response(409, { status: 'duplicate_submission' });
  if (!(await verifyTurnstile(submission.turnstileToken, env, fetcher))) {
    duplicateIds.delete(idempotencyKey);
    return response(400, { status: 'spam_check_failed' });
  }
  if (!(await sendEmail(submission, env, fetcher))) {
    duplicateIds.delete(idempotencyKey);
    return response(502, { status: 'delivery_failed' });
  }
  return response(202, { status: 'accepted', mode: 'provider-accepted' });
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/consultas-empresariales') return handleContact(request, env, fetch);
    if (request.method !== 'GET' && request.method !== 'HEAD') return response(405, { status: 'method_not_allowed' });
    return env.ASSETS.fetch(request);
  },
};

export default worker;
