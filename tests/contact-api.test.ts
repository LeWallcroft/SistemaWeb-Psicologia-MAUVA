import assert from 'node:assert/strict';
import test from 'node:test';
const workerModule = await import('../worker/index.ts').catch(() => null);

const request = (body: unknown, headers: Record<string, string> = {}) => new Request('http://localhost:8787/api/consultas-empresariales', {
  method: 'POST',
  headers: { origin: 'http://localhost:8787', 'content-type': 'application/json', ...headers },
  body: JSON.stringify(body),
});

const sample = {
  service: 'consultoria-nom-035',
  name: 'Prueba Sintética',
  company: 'Organización Ejemplo',
  email: 'prueba@example.test',
  phone: '',
  message: 'Solicitud de prueba local, sin datos reales.',
  privacyAccepted: true,
  website: '',
  submissionId: 'test-submission-0001',
};

test('disabled mode rejects submissions without parsing or sending their body', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const response = await workerModule.default.fetch(request(sample), { CONTACT_MODE: 'disabled' } as never);
  assert.equal(response.status, 503);
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
  assert.deepEqual(await response.json(), { status: 'unavailable' });
});

test('local mock mode accepts only synthetic email addresses and returns no submitted data', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const response = await workerModule.default.fetch(request(sample), { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 202);
  assert.deepEqual(await response.json(), { status: 'accepted', mode: 'local-mock' });
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
});

test('rejects an unknown service without calling external systems', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const response = await workerModule.default.fetch(request({ ...sample, service: 'arbitrary-recipient' }), { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { status: 'invalid_request' });
});

test('rejects a cross-origin submission before reading it', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const response = await workerModule.default.fetch(request(sample, { origin: 'https://unrelated.example' }), { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { status: 'origin_rejected' });
});

test('rejects non-JSON content types that merely share the application/json prefix', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const malformedType = new Request('http://localhost:8787/api/consultas-empresariales', {
    method: 'POST', headers: { origin: 'http://localhost:8787', 'content-type': 'application/jsonp' }, body: JSON.stringify(sample),
  });
  const response = await workerModule.default.fetch(malformedType, { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 415);
});

test('a mock request from a remote host is not acknowledged even when the honeypot is filled', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const remote = new Request('https://demo.example/api/consultas-empresariales', {
    method: 'POST', headers: { origin: 'https://demo.example', 'content-type': 'application/json' },
    body: JSON.stringify({ ...sample, website: 'bot-field', submissionId: 'test-submission-honeypot' }),
  });
  const response = await workerModule.default.fetch(remote, { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 503);
});

test('local mock never accepts a real or non-synthetic email address', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const response = await workerModule.default.fetch(request({ ...sample, email: 'person@example.com', submissionId: 'test-submission-0002' }), { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { status: 'unavailable' });
});

test('rejects unknown payload keys instead of honoring a browser supplied recipient', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const response = await workerModule.default.fetch(request({ ...sample, to: 'attacker@example.test' }), { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { status: 'invalid_request' });
});

test('rejects a request that does not include the privacy acceptance flag', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const response = await workerModule.default.fetch(request({ ...sample, privacyAccepted: false, submissionId: 'test-submission-privacy' }), { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 400);
});

test('enforces the body limit while streaming even when content-length is absent', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const largeRequest = new Request('http://localhost:8787/api/consultas-empresariales', {
    method: 'POST',
    headers: { origin: 'http://localhost:8787', 'content-type': 'application/json' },
    body: JSON.stringify({ ...sample, message: 'a'.repeat(9_000) }),
  });
  const response = await workerModule.default.fetch(largeRequest, { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 413);
  assert.deepEqual(await response.json(), { status: 'request_too_large' });
});

test('does not run local mock mode on a non-local hostname', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const remote = new Request('https://demo.example/api/consultas-empresariales', {
    method: 'POST',
    headers: { origin: 'https://demo.example', 'content-type': 'application/json' },
    body: JSON.stringify({ ...sample, submissionId: 'test-submission-not-local' }),
  });
  const response = await workerModule.default.fetch(remote, { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
  assert.equal(response.status, 503);
});

test('does not send anything in local mock mode even with valid synthetic fields', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const originalFetch = globalThis.fetch;
  let outgoing = 0;
  globalThis.fetch = (async () => { outgoing++; throw new Error('network calls are forbidden in this test'); }) as typeof fetch;
  try {
    const response = await workerModule.default.fetch(request({ ...sample, submissionId: 'test-submission-no-egress' }), { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never);
    assert.equal(response.status, 202);
    assert.equal(outgoing, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('live mode uses fixed recipient, validated reply-to and escaped content with provider mocks', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, init });
    if (url.includes('/siteverify')) return Response.json({ success: true, hostname: 'localhost', action: 'enterprise_contact' });
    return Response.json({ id: 'synthetic-provider-accepted-id' }, { status: 200 });
  }) as typeof fetch;
  try {
    const submission = { ...sample, name: '<script>alert(1)</script>', submissionId: 'test-submission-live-mock', turnstileToken: 'synthetic-token' };
    const env = {
      CONTACT_MODE: 'live', ENVIRONMENT: 'production', CONTACT_TO: 'intake@example.test',
      RESEND_FROM: 'MAUVA <notifier@verified.example>', RESEND_API_KEY: 'synthetic-key',
      TURNSTILE_SECRET: 'synthetic-turnstile-secret', TURNSTILE_HOSTNAME: 'localhost',
      CONTACT_LIMITER: { limit: async () => ({ success: true }) },
    } as never;
    const response = await workerModule.default.fetch(request(submission, { 'cf-connecting-ip': '192.0.2.10' }), env);
    assert.equal(response.status, 202);
    assert.deepEqual(await response.json(), { status: 'accepted', mode: 'provider-accepted' });
    assert.equal(calls.length, 2);
    const mail = JSON.parse(String(calls[1].init?.body));
    assert.deepEqual(mail.to, ['intake@example.test']);
    assert.equal(mail.reply_to, 'prueba@example.test');
    assert.ok(!mail.html.includes('<script>'));
    assert.ok(mail.html.includes('&lt;script&gt;'));
    assert.equal(new Headers(calls[1].init?.headers).get('idempotency-key'), 'mauva-business-test-submission-live-mock');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('live mode rejects a failed Turnstile verification without calling Resend', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const originalFetch = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    calls.push(String(input));
    return Response.json({ success: false, 'error-codes': ['invalid-input-response'] });
  }) as typeof fetch;
  try {
    const env = {
      CONTACT_MODE: 'live', CONTACT_TO: 'intake@example.test', RESEND_FROM: 'notifier@verified.example', RESEND_API_KEY: 'synthetic-key',
      TURNSTILE_SECRET: 'synthetic-secret', TURNSTILE_HOSTNAME: 'localhost',
      CONTACT_LIMITER: { limit: async () => ({ success: true }) },
    } as never;
    const response = await workerModule.default.fetch(request({ ...sample, submissionId: 'test-submission-turnstile-fail', turnstileToken: 'invalid-synthetic-token' }, { 'cf-connecting-ip': '192.0.2.12' }), env);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { status: 'spam_check_failed' });
    assert.deepEqual(calls, ['https://challenges.cloudflare.com/turnstile/v0/siteverify']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('provider failure is reported as recoverable and retries reuse Resend idempotency key', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const originalFetch = globalThis.fetch;
  const resendKeys: string[] = [];
  let sendAttempt = 0;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).includes('/siteverify')) return Response.json({ success: true, hostname: 'localhost', action: 'enterprise_contact' });
    resendKeys.push(new Headers(init?.headers).get('idempotency-key') ?? '');
    sendAttempt++;
    return sendAttempt === 1
      ? Response.json({ message: 'synthetic provider error; never reflected to caller' }, { status: 500 })
      : Response.json({ id: 'synthetic-provider-accepted-id' }, { status: 200 });
  }) as typeof fetch;
  try {
    const env = {
      CONTACT_MODE: 'live', CONTACT_TO: 'intake@example.test', RESEND_FROM: 'notifier@verified.example', RESEND_API_KEY: 'synthetic-key',
      TURNSTILE_SECRET: 'synthetic-secret', TURNSTILE_HOSTNAME: 'localhost',
      CONTACT_LIMITER: { limit: async () => ({ success: true }) },
    } as never;
    const submission = { ...sample, submissionId: 'test-submission-provider-retry', turnstileToken: 'synthetic-token' };
    const first = await workerModule.default.fetch(request(submission, { 'cf-connecting-ip': '192.0.2.13' }), env);
    const second = await workerModule.default.fetch(request(submission, { 'cf-connecting-ip': '192.0.2.13' }), env);
    assert.equal(first.status, 502);
    const firstBody = await first.text();
    assert.deepEqual(JSON.parse(firstBody), { status: 'delivery_failed' });
    assert.doesNotMatch(firstBody, /synthetic provider error/);
    assert.equal(second.status, 202);
    assert.deepEqual(resendKeys, ['mauva-business-test-submission-provider-retry', 'mauva-business-test-submission-provider-retry']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('live mode applies the rate limit before reading or contacting external services', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const originalFetch = globalThis.fetch;
  let outgoing = 0;
  globalThis.fetch = (async () => { outgoing++; throw new Error('network calls are forbidden in this test'); }) as typeof fetch;
  try {
    const env = { CONTACT_MODE: 'live', CONTACT_LIMITER: { limit: async () => ({ success: false }) } } as never;
    const response = await workerModule.default.fetch(request({ ...sample, submissionId: 'test-submission-limited' }, { 'cf-connecting-ip': '192.0.2.11' }), env);
    assert.equal(response.status, 429);
    assert.deepEqual(await response.json(), { status: 'rate_limited' });
    assert.equal(outgoing, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('does not treat a repeated client submission id as a second local request', async () => {
  assert.ok(workerModule, 'contact worker is not implemented');
  const env = { CONTACT_MODE: 'mock', ENVIRONMENT: 'local' } as never;
  const duplicateSample = { ...sample, submissionId: 'test-submission-duplicate-1' };
  const first = await workerModule.default.fetch(request(duplicateSample), env);
  const second = await workerModule.default.fetch(request(duplicateSample), env);
  assert.equal(first.status, 202);
  assert.equal(second.status, 409);
});
