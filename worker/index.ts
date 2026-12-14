import { createContactHandler, createSubmissionLedger, jsonResponse } from '../packages/contact-core/index.ts';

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

const ledger = createSubmissionLedger();
const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/consultas-empresariales') {
      const handle = createContactHandler(env, {
        allowMock: true,
        ledger,
        clientAddress: (incoming) => incoming.headers.get('cf-connecting-ip'),
        limit: async (incoming) => {
          const address = incoming.headers.get('cf-connecting-ip');
          if (!address || !env.CONTACT_LIMITER) throw new Error('rate limiter unavailable');
          return (await env.CONTACT_LIMITER.limit({ key: address })).success;
        },
      });
      return handle(request);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return jsonResponse(405, { status: 'method_not_allowed' });
    return env.ASSETS.fetch(request);
  },
};

export default worker;
