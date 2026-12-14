import Fastify, { LogController } from 'fastify';
import rateLimit from '@fastify/rate-limit';
import { createContactHandler, createSubmissionLedger, jsonResponse, MAX_BODY_BYTES } from '../../../packages/contact-core/index.ts';
import type { ApiConfig } from './config.ts';

export async function buildApp(config: ApiConfig, fetcher: typeof fetch = fetch) {
  const app = Fastify({
    bodyLimit: MAX_BODY_BYTES,
    trustProxy: config.TRUSTED_PROXY_CIDRS,
    logger: { level: 'info', redact: ['req.headers.authorization', 'req.headers.cookie'] },
    logController: new LogController({ disableRequestLogging: true }),
    requestTimeout: 15_000,
  });

  app.removeContentTypeParser('application/json');
  app.addContentTypeParser('application/json', { parseAs: 'buffer' }, (_request, body, done) => done(null, body));

  app.addHook('onSend', async (_request, reply, payload) => {
    reply.header('cache-control', 'no-store, max-age=0');
    reply.header('x-content-type-options', 'nosniff');
    return payload;
  });

  await app.register(rateLimit, {
    global: false,
    keyGenerator: (request) => request.ip,
    errorResponseBuilder: () => Object.assign(new Error('rate_limited'), { statusCode: 429 }),
  });

  app.get('/healthz', async (_request, reply) => reply.header('cache-control', 'no-store').send({ status: 'ok' }));

  const ledger = createSubmissionLedger();
  const handleContact = createContactHandler(config, {
    fetcher,
    expectedOrigin: config.PUBLIC_ORIGIN,
    allowMock: config.ENVIRONMENT === 'local',
    ledger,
    clientAddress: (request) => request.headers.get('x-mauva-client-address'),
    limit: async () => true,
  });

  app.all('/api/consultas-empresariales', {
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
    bodyLimit: MAX_BODY_BYTES,
  }, async (request, reply) => {
    const headers = new Headers();
    if (request.headers.origin) headers.set('origin', request.headers.origin);
    if (request.headers['content-type']) headers.set('content-type', request.headers['content-type']);
    if (request.headers['content-length']) headers.set('content-length', request.headers['content-length']);
    headers.set('x-mauva-client-address', request.ip);
    const body = request.method === 'POST' && Buffer.isBuffer(request.body) ? request.body : undefined;
    let nativeRequest: Request;
    try {
      nativeRequest = new Request(`${config.PUBLIC_ORIGIN}${request.url}`, { method: request.method, headers, body: body ? new Uint8Array(body) as BodyInit : undefined });
    } catch {
      const invalid = jsonResponse(400, { status: 'invalid_request' });
      return reply.code(invalid.status).headers(Object.fromEntries(invalid.headers)).send(await invalid.text());
    }
    const response = await handleContact(nativeRequest);
    return reply.code(response.status).headers(Object.fromEntries(response.headers)).send(await response.text());
  });

  app.setErrorHandler((error, request, reply) => {
    const statusCode = (error as { statusCode?: number }).statusCode ?? 500;
    const status = statusCode === 413 ? 413 : statusCode === 415 ? 415 : statusCode === 429 ? 429 : statusCode >= 500 ? 500 : 400;
    const statusName = status === 413 ? 'request_too_large' : status === 415 ? 'unsupported_media_type' : status === 429 ? 'rate_limited' : status === 500 ? 'unavailable' : 'invalid_request';
    if (status === 500) app.log.error({ requestId: request.id }, 'Unhandled API error');
    return reply.code(status).send({ status: statusName });
  });

  app.setNotFoundHandler((_request, reply) => reply.code(404).send({ status: 'not_found' }));
  return app;
}
