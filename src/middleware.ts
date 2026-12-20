// Сайт живе в підпапці (base в astro.config), а шляхи в компонентах і контенті записані від кореня: /images/..., /ua/.
// Тут до таких шляхів в атрибутах HTML додається підпапка, тож у контенті їх можна писати як раніше
import { defineMiddleware } from 'astro:middleware';
import { base } from './languages';

const attributes = /\b(src|href|srcset|poster|action|data-lightbox)="\/(?!\/|@)/g;

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!base || !response.headers.get('content-type')?.includes('text/html')) return response;

  const html = (await response.text()).replace(attributes, (match, name, offset, text) =>
    text.startsWith(`${base}/`, offset + name.length + 2) ? match : `${name}="${base}/`
  );
  return new Response(html, { status: response.status, statusText: response.statusText, headers: response.headers });
});
