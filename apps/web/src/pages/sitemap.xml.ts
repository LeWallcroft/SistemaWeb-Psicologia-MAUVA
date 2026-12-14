import type { APIRoute } from 'astro';
import { allServices } from '../content/site';

const paths = ['/', '/servicios/', '/nosotros/', '/privacidad/', '/terminos/', ...allServices.filter((service) => service.slug.startsWith('empresariales/')).map((service) => `/servicios/${service.slug}/`)];
const indexable = import.meta.env.PUBLIC_INDEXABLE === 'true' && Boolean(import.meta.env.SITE);

export const GET: APIRoute = ({ site }) => {
  const urls = indexable && site
    ? paths.map((path) => `<url><loc>${new URL(path, site).href}</loc></url>`).join('')
    : '';

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
