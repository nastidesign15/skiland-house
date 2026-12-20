// Дозволяє пошуковикам увесь сайт і вказує на карту сайту
import type { APIRoute } from 'astro';
import { withBase } from '../languages';

export const GET: APIRoute = ({ site, url }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(withBase('/sitemap.xml'), site ?? url).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
