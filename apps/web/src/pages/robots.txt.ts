import type { APIRoute } from 'astro';

const indexable = import.meta.env.PUBLIC_INDEXABLE === 'true' && Boolean(import.meta.env.SITE);

export const GET: APIRoute = ({ site }) => {
  if (!indexable || !site) {
    return new Response('User-agent: *\nDisallow: /\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  return new Response(`User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
