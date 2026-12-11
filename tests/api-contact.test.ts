import assert from 'node:assert/strict';
import test from 'node:test';
import { buildApp } from '../apps/api/src/app.ts';
import { loadConfig } from '../apps/api/src/config.ts';

const sample = {
  service: 'consultoria-nom-035', name: 'Prueba Sintética', company: 'Organización Ejemplo',
  email: 'prueba@example.test', phone: '', message: 'Solicitud sintética.', privacyAccepted: true,
  website: '', submissionId: 'api-synthetic-test-0001',
};

async function appFor(env: NodeJS.ProcessEnv = {}) {
  return buildApp(loadConfig({ PUBLIC_ORIGIN: 'http://localhost:3000', ...env }));
}

test('Node API keeps live contact disabled by default and returns no-store headers', async () => {
  const app = await appFor();
  try {
    const response = await app.inject({ method: 'POST', url: '/api/consultas-empresariales', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, payload: sample });
    assert.equal(response.statusCode, 503);
    assert.deepEqual(response.json(), { status: 'unavailable' });
    assert.match(response.headers['cache-control'] ?? '', /no-store/);
    assert.equal(response.headers['x-content-type-options'], 'nosniff');
  } finally { await app.close(); }
});

test('Node API local mock accepts synthetic submissions without external calls', async () => {
  const app = await appFor({ CONTACT_MODE: 'mock', ENVIRONMENT: 'local' });
  try {
    const response = await app.inject({ method: 'POST', url: '/api/consultas-empresariales', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, payload: sample });
    assert.equal(response.statusCode, 202);
    assert.deepEqual(response.json(), { status: 'accepted', mode: 'local-mock' });
  } finally { await app.close(); }
});

test('Node API rejects cross-origin requests and browser-controlled destinations', async () => {
  const app = await appFor({ CONTACT_MODE: 'mock', ENVIRONMENT: 'local' });
  try {
    const cross = await app.inject({ method: 'POST', url: '/api/consultas-empresariales', headers: { origin: 'https://attacker.example', 'content-type': 'application/json' }, payload: sample });
    assert.equal(cross.statusCode, 403);
    const altered = await app.inject({ method: 'POST', url: '/api/consultas-empresariales', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, payload: { ...sample, to: 'attacker@example.test' } });
    assert.equal(altered.statusCode, 400);
  } finally { await app.close(); }
});

test('Node API preserves the fixed recipient, Turnstile checks, escaping and Resend idempotency', async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const mockedFetch: typeof fetch = async (input, init) => {
    const url = String(input); calls.push({ url, init });
    if (url.includes('/siteverify')) return Response.json({ success: true, hostname: 'mauva.example.test', action: 'enterprise_contact' });
    return Response.json({ id: 'synthetic-accepted' });
  };
  const config = loadConfig({
    CONTACT_MODE: 'live', ENVIRONMENT: 'production', PUBLIC_ORIGIN: 'https://mauva.example.test', TRUSTED_PROXY_CIDRS: '127.0.0.1',
    CONTACT_TO: 'inbox@example.test', RESEND_FROM: 'MAUVA <notifier@verified.example.test>', RESEND_API_KEY: 'synthetic-resend-key',
    TURNSTILE_SECRET: 'synthetic-turnstile-secret', TURNSTILE_HOSTNAME: 'mauva.example.test',
  });
  const app = await buildApp(config, mockedFetch);
  try {
    const response = await app.inject({
      method: 'POST', url: '/api/consultas-empresariales', remoteAddress: '127.0.0.1',
      headers: { origin: config.PUBLIC_ORIGIN, 'content-type': 'application/json' },
      payload: { ...sample, name: '<script>synthetic</script>', submissionId: 'api-live-test-000001', turnstileToken: 'synthetic-token' },
    });
    assert.equal(response.statusCode, 202);
    assert.deepEqual(response.json(), { status: 'accepted', mode: 'provider-accepted' });
    assert.equal(calls.length, 2);
    const email = JSON.parse(String(calls[1].init?.body));
    assert.deepEqual(email.to, ['inbox@example.test']);
    assert.equal(email.reply_to, 'prueba@example.test');
    assert.ok(!email.html.includes('<script>'));
    assert.ok(email.html.includes('&lt;script&gt;'));
    assert.equal(new Headers(calls[1].init?.headers).get('idempotency-key'), 'mauva-business-api-live-test-000001');
  } finally { await app.close(); }
});

test('live configuration refuses missing secrets, non-HTTPS origins, or unspecified proxy ranges', () => {
  assert.equal(loadConfig({}).HOST, '127.0.0.1');
  assert.throws(() => loadConfig({ CONTACT_MODE: 'live' }), /CONTACT_TO/);
  assert.throws(() => loadConfig({ CONTACT_MODE: 'live', CONTACT_TO: 'inbox@example.test', RESEND_FROM: 'sender@example.test', RESEND_API_KEY: 'synthetic', TURNSTILE_SECRET: 'synthetic', TURNSTILE_HOSTNAME: 'example.test', PUBLIC_ORIGIN: 'http://example.test', TRUSTED_PROXY_CIDRS: '127.0.0.1' }), /HTTPS/);
  assert.throws(() => loadConfig({ CONTACT_MODE: 'live', CONTACT_TO: 'inbox@example.test', RESEND_FROM: 'sender@example.test', RESEND_API_KEY: 'synthetic', TURNSTILE_SECRET: 'synthetic', TURNSTILE_HOSTNAME: 'example.test', PUBLIC_ORIGIN: 'https://example.test' }), /TRUSTED_PROXY_CIDRS/);
  assert.throws(() => loadConfig({ CONTACT_MODE: 'live', CONTACT_TO: 'invalid mailbox', RESEND_FROM: 'sender@example.test', RESEND_API_KEY: 'synthetic', TURNSTILE_SECRET: 'synthetic', TURNSTILE_HOSTNAME: 'example.test', PUBLIC_ORIGIN: 'https://example.test', TRUSTED_PROXY_CIDRS: '127.0.0.1' }), /valid mailbox/);
  assert.throws(() => loadConfig({ CONTACT_MODE: 'live', CONTACT_TO: 'inbox@example.test', RESEND_FROM: 'sender@example.test', RESEND_API_KEY: 'synthetic', TURNSTILE_SECRET: 'synthetic', TURNSTILE_HOSTNAME: 'other.example', PUBLIC_ORIGIN: 'https://example.test', TRUSTED_PROXY_CIDRS: '127.0.0.1' }), /must match/);
});

test('Node API health endpoint is separate from contact activation', async () => {
  const app = await appFor();
  try {
    const response = await app.inject('/healthz');
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { status: 'ok' });
  } finally { await app.close(); }
});

test('Node API rate limits repeated requests from the same client in mock mode', async () => {
  const app = await appFor({ CONTACT_MODE: 'mock', ENVIRONMENT: 'local' });
  try {
    const results = [];
    for (let attempt = 0; attempt < 6; attempt++) {
      results.push(await app.inject({ method: 'POST', url: '/api/consultas-empresariales', remoteAddress: '192.0.2.20', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, payload: { ...sample, submissionId: `api-rate-test-${String(attempt).padStart(5, '0')}` } }));
    }
    assert.equal(results.at(-1)?.statusCode, 429);
    assert.deepEqual(results.at(-1)?.json(), { status: 'rate_limited' });
  } finally { await app.close(); }
});

test('Node API caps request payload size at 8 KiB', async () => {
  const app = await appFor({ CONTACT_MODE: 'mock', ENVIRONMENT: 'local' });
  try {
    const response = await app.inject({ method: 'POST', url: '/api/consultas-empresariales', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, payload: { ...sample, message: 'x'.repeat(9_000) } });
    assert.equal(response.statusCode, 413);
    assert.deepEqual(response.json(), { status: 'request_too_large' });
  } finally { await app.close(); }
});
