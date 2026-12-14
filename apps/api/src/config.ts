import type { ContactConfig } from '../../../packages/contact-core/index.ts';
import { readFileSync } from 'node:fs';

export type ApiConfig = ContactConfig & {
  HOST: string;
  PORT: number;
  PUBLIC_ORIGIN: string;
  TRUSTED_PROXY_CIDRS: string[];
};

function required(env: NodeJS.ProcessEnv, key: string): string {
  const value = secretValue(env, key)?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

function secretValue(env: NodeJS.ProcessEnv, key: string): string | undefined {
  const direct = env[key];
  if (direct !== undefined && direct !== '') return direct;
  const file = env[`${key}_FILE`];
  if (!file) return direct;
  try { return readFileSync(file, 'utf8').trim(); }
  catch { throw new Error(`Unable to read configured secret file for ${key}.`); }
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const mode = env.CONTACT_MODE ?? 'disabled';
  if (!['disabled', 'mock', 'live'].includes(mode)) throw new Error('CONTACT_MODE must be disabled, mock, or live.');
  const origin = env.PUBLIC_ORIGIN ?? 'http://localhost:3000';
  let parsedOrigin: URL;
  try { parsedOrigin = new URL(origin); } catch { throw new Error('PUBLIC_ORIGIN must be an absolute origin.'); }
  if (!['http:', 'https:'].includes(parsedOrigin.protocol) || parsedOrigin.origin !== origin.replace(/\/$/, '')) {
    throw new Error('PUBLIC_ORIGIN must contain only the canonical scheme, hostname, and optional port.');
  }
  const trustedProxyCidrs = (env.TRUSTED_PROXY_CIDRS ?? '').split(',').map((item) => item.trim()).filter(Boolean);
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be a valid TCP port.');
  if (mode === 'live') {
    const recipient = required(env, 'CONTACT_TO');
    const sender = required(env, 'RESEND_FROM');
    required(env, 'RESEND_API_KEY');
    required(env, 'TURNSTILE_SECRET');
    const turnstileHostname = required(env, 'TURNSTILE_HOSTNAME');
    if (parsedOrigin.protocol !== 'https:') throw new Error('Live contact requires HTTPS in PUBLIC_ORIGIN.');
    if (trustedProxyCidrs.length === 0) throw new Error('Live contact requires explicit TRUSTED_PROXY_CIDRS.');
    const emailPattern = /^[^\s@<>(),;:\\"[\]]+@[^\s@<>(),;:\\"[\]]+\.[^\s@<>(),;:\\"[\]]+$/u;
    const senderAddress = sender.replace(/^.*<([^>]+)>.*$/, '$1');
    if (!emailPattern.test(recipient) || !emailPattern.test(senderAddress) || /[\r\n]/.test(sender)) throw new Error('CONTACT_TO and RESEND_FROM must contain valid mailbox addresses.');
    if (turnstileHostname !== parsedOrigin.hostname) throw new Error('TURNSTILE_HOSTNAME must match PUBLIC_ORIGIN hostname.');
  }
  return {
    CONTACT_MODE: mode as ApiConfig['CONTACT_MODE'],
    ENVIRONMENT: env.ENVIRONMENT === 'production' ? 'production' : 'local',
    CONTACT_TO: secretValue(env, 'CONTACT_TO'),
    RESEND_FROM: secretValue(env, 'RESEND_FROM'),
    RESEND_API_KEY: secretValue(env, 'RESEND_API_KEY'),
    TURNSTILE_SECRET: secretValue(env, 'TURNSTILE_SECRET'),
    TURNSTILE_HOSTNAME: env.TURNSTILE_HOSTNAME,
    HOST: env.HOST ?? '127.0.0.1',
    PORT: port,
    PUBLIC_ORIGIN: parsedOrigin.origin,
    TRUSTED_PROXY_CIDRS: trustedProxyCidrs,
  };
}
